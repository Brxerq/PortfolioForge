import { BlockList, isIP } from 'node:net';
import { promises as dns } from 'node:dns';
import https from 'node:https';
import type { SecureContextOptions } from 'node:tls';
import { MAX_BYTES, inspectImage, type ImageInfo } from './image-bytes';
import { svgSize } from './svg-size';

/** One answer from a site. `body` is read only when it is wanted; a body not read is closed. */
export type Fetched = { status: number; location?: string; body: AsyncIterable<Uint8Array> };

/** The network, passed in so tests use a local fake. `get` must connect to `address`, never look the name up again. */
export type LogoDeps = {
  resolve: (host: string) => Promise<string[]>;
  get: (url: URL, address: string, signal: AbortSignal) => Promise<Fetched>;
  timeoutMs?: number;
};

/** A found icon: a picture the assets route takes, or an SVG, which the builder draws to pixels before upload. */
export type LogoInfo = Omit<ImageInfo, 'ext'> & { ext: ImageInfo['ext'] | 'svg' };

export type LogoResult =
  { ok: true; bytes: Uint8Array; info: LogoInfo } | { ok: false; status: number; message: string };

export const LOGO_TIMEOUT_MS = 10_000;
/** For one address to answer with headers, and for one name to resolve. */
export const CONNECT_MS = 3_000;
const HTML_MAX = 512_000;
const MAX_REDIRECTS = 3;
const MAX_LINKS = 4;

// Separate lists: a BlockList checks an IPv4 address against IPv6 rules too, as ::ffff:a.b.c.d.
const V4 = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4]
] as const)
  V4.addSubnet(net, bits, 'ipv4');
// Only global unicast (2000::/3) is public. Outside it: ::1, ::, ::ffff:0:0/96 (IPv4-mapped), 64:ff9b::/96,
// fc00::/7, fe80::/10, ff00::/8 and the rest. Inside it, the special blocks below are refused too.
const V6 = new BlockList();
for (const [net, bits] of [
  ['::', 3],
  ['4000::', 2],
  ['8000::', 1],
  ['2001::', 23],
  ['2001:db8::', 32],
  ['2002::', 16],
  ['3fff::', 20]
] as const)
  V6.addSubnet(net, bits, 'ipv6');

/** True only for an address on the public internet. */
export function isPublic(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !V4.check(address, 'ipv4');
  if (family === 6) return !V6.check(address, 'ipv6');
  return false;
}

const NAME = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** The site's name from what the person typed ("example.com", "https://example.com/"), or why it is refused. */
export function domainOf(input: string): { host: string } | { problem: string } {
  let s = input.trim().toLowerCase();
  if (/^[a-z][a-z0-9+.-]*:/.test(s) && !s.startsWith('https://')) return { problem: 'Only https sites can be used' };
  s = s.replace(/^https:\/\//, '').replace(/\/$/, '');
  return NAME.test(s) ? { host: s } : { problem: 'Type a domain, like example.com' };
}

/** Thrown for a rule the site broke: the reason is shown when nothing else is found. */
class Refused extends Error {}

/** Waits for `p`, or throws when the run is cancelled or out of time. */
function until<T>(p: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise<T>((resolve, reject) => {
    const stop = () => reject(signal.reason);
    signal.addEventListener('abort', stop, { once: true });
    p.then(resolve, reject).finally(() => signal.removeEventListener('abort', stop));
  });
}

const close = async (body: AsyncIterable<Uint8Array>) => {
  try {
    await body[Symbol.asyncIterator]().return?.();
  } catch {
    // Closing a body that already failed is fine.
  }
};

/**
 * Reads at most `max` bytes and closes the body as soon as there are more. A picture over `max` is refused;
 * a page (`cut`) keeps its first `max` bytes, where the icon links are.
 */
async function read(body: AsyncIterable<Uint8Array>, max: number, signal: AbortSignal, cut: boolean) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const it = body[Symbol.asyncIterator]();
  try {
    // Each chunk is awaited against the deadline, so a body that stalls after its headers still ends.
    for (let r = await until(it.next(), signal); !r.done; r = await until(it.next(), signal)) {
      const chunk = r.value;
      if (size + chunk.length > max) {
        if (!cut) throw new Refused('The picture is over 5 MB');
        chunks.push(chunk.subarray(0, max - size));
        size = max;
        break;
      }
      size += chunk.length;
      chunks.push(chunk);
    }
  } finally {
    void Promise.resolve(it.return?.()).catch(() => {});
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** `dead`: addresses that did not connect in this run; they are tried last, so each costs its wait once. */
type Run = { deps: LogoDeps; hosts: string[]; signal: AbortSignal; answered: Set<string>; dead: Set<string> };

/**
 * Gets one URL. Every step is checked: https, port 443, one of the site's two names, every address public,
 * and the connection goes to the address that was checked. Redirects are followed by hand, at most 3.
 * Returns null for an answer that is not 200.
 */
async function fetchFrom(
  start: URL,
  max: number,
  run: Run,
  cut = false
): Promise<{ url: URL; bytes: Uint8Array } | null> {
  let url = start;
  for (let hop = 0; ; hop++) {
    if (url.protocol !== 'https:' || url.port !== '' || url.username || url.password)
      throw new Refused('Only https on the usual port is used');
    if (!run.hosts.includes(url.hostname)) throw new Refused(`Only ${run.hosts[0]} and ${run.hosts[1]} are used`);
    const addresses = await until(run.deps.resolve(url.hostname), run.signal);
    if (!addresses.length) throw new Error('No address');
    if (!addresses.every(isPublic)) throw new Refused('That site is not on the public internet');
    // Every address is checked above, so the next one is tried when one does not connect (no IPv6, say).
    let res: Fetched | undefined;
    const order = [...addresses.filter((a) => !run.dead.has(a)), ...addresses.filter((a) => run.dead.has(a))];
    for (const [i, address] of order.entries()) {
      try {
        res = await until(run.deps.get(url, address, run.signal), run.signal);
        run.dead.delete(address);
        break;
      } catch (e) {
        if (run.signal.aborted || i === order.length - 1) throw e;
        run.dead.add(address);
      }
    }
    if (!res) throw new Error('No connection');
    run.answered.add(url.hostname);
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      await close(res.body);
      if (hop >= MAX_REDIRECTS || !res.location) throw new Refused('The site sent too many redirects');
      url = new URL(res.location, url);
      continue;
    }
    if (res.status !== 200) {
      await close(res.body);
      return null;
    }
    return { url, bytes: await read(res.body, max, run.signal, cut) };
  }
}

const attr = (tag: string, name: string) =>
  new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')
    .exec(tag)
    ?.slice(1)
    .find((v) => v !== undefined);

/** An SVG link ranks as a large icon: it draws sharp at any size. */
const SVG_RANK = 1024;

/** The icon links of a home page, best first: apple-touch-icon, then the largest icon (an SVG counts as large). */
export function iconLinks(html: string, page: URL): URL[] {
  const found: { url: URL; rank: number }[] = [];
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = (attr(tag, 'rel') ?? '').toLowerCase().split(/\s+/);
    const touch = rel.includes('apple-touch-icon') || rel.includes('apple-touch-icon-precomposed');
    if (!touch && !rel.includes('icon')) continue;
    const href = attr(tag, 'href');
    if (!href) continue;
    let url: URL;
    try {
      url = new URL(href.trim(), page);
    } catch {
      continue;
    }
    // A zipped SVG cannot be read without unpacking it.
    if (/\.svgz$/i.test(url.pathname)) continue;
    const svg = /svg/i.test(attr(tag, 'type') ?? '') || /\.svg$/i.test(url.pathname);
    const size = svg
      ? SVG_RANK
      : Math.max(0, ...(attr(tag, 'sizes') ?? '').split(/\s+/).map((s) => Number(s.split('x')[0]) || 0));
    found.push({ url, rank: (touch ? 100_000 : 0) + size });
  }
  return found.sort((a, b) => b.rank - a.rank).map((f) => f.url);
}

/**
 * The largest PNG inside an ICO file (a favicon.ico is usually one), or null. BMP entries are skipped:
 * only PNG data goes on to `inspectImage`.
 */
export function icoPng(b: Uint8Array): Uint8Array | null {
  if (b.length < 6 || b[0] !== 0 || b[1] !== 0 || b[2] !== 1 || b[3] !== 0) return null;
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let best: { png: Uint8Array; side: number } | null = null;
  for (let i = 0, count = view.getUint16(4, true); i < count && 6 + 16 * (i + 1) <= b.length; i++) {
    const at = 6 + 16 * i;
    const side = b[at] || 256;
    const size = view.getUint32(at + 8, true);
    const from = view.getUint32(at + 12, true);
    if (from + size > b.length || size < 8) continue;
    const png = b.subarray(from, from + size);
    if (png[0] !== 0x89 || png[1] !== 0x50 || png[2] !== 0x4e || png[3] !== 0x47) continue;
    if (!best || side > best.side) best = { png, side };
  }
  return best?.png ?? null;
}

/**
 * A PNG that `inspectImage` refuses only for its camera data (an eXIf chunk), as some site icons have. A logo is
 * drawn again in the browser before upload (`forUpload`), which drops that data, so it can be offered.
 */
function pngWithExif(b: Uint8Array): LogoInfo | null {
  const head = String.fromCharCode(...b.subarray(0, 16));
  if (b.length < 33 || head.slice(1, 4) !== 'PNG' || head.slice(12, 16) !== 'IHDR') return null;
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const [width, height] = [view.getUint32(16), view.getUint32(20)];
  return width && height && width <= 8000 && height <= 8000 ? { ext: 'png', width, height } : null;
}

const picture = (raw: Uint8Array): LogoResult | null => {
  const bytes = inspectImage(raw) ? raw : (icoPng(raw) ?? raw);
  const info = inspectImage(bytes) ?? pngWithExif(bytes);
  if (info) return { ok: true, bytes, info };
  // Only shown in an <img> and drawn to pixels on upload, where an SVG runs no script and loads nothing.
  const svg = svgSize(new TextDecoder().decode(raw.subarray(0, 4096)));
  return svg ? { ok: true, bytes: raw, info: { ext: 'svg', ...svg } } : null;
};

/**
 * Looks for a site's own icon: /apple-touch-icon.png, the icon links of its home page, then /favicon.ico.
 * Only the domain and its www. form are contacted, over https, within 10 seconds; nothing is saved.
 */
export async function findLogo(input: string, deps: LogoDeps = NETWORK, cancel?: AbortSignal): Promise<LogoResult> {
  const name = domainOf(input);
  if ('problem' in name) return { ok: false, status: 400, message: name.problem };
  const bare = name.host.replace(/^www\./, '');
  const hosts = [name.host, name.host === bare ? `www.${bare}` : bare];
  const timeout = AbortSignal.timeout(deps.timeoutMs ?? LOGO_TIMEOUT_MS);
  const signal = cancel ? AbortSignal.any([cancel, timeout]) : timeout;
  const run: Run = { deps, hosts, signal, answered: new Set(), dead: new Set() };
  let refusal = '';

  const tryImage = async (url: URL) => {
    try {
      const got = await fetchFrom(url, MAX_BYTES, run);
      return got && picture(got.bytes);
    } catch (e) {
      if (signal.aborted) throw e;
      if (e instanceof Refused) refusal ||= e.message;
      return null;
    }
  };

  try {
    for (const host of hosts) {
      // The www. form is tried only when the first name did not answer at all.
      if (run.answered.size) break;
      const found = await tryImage(new URL(`https://${host}/apple-touch-icon.png`));
      if (found) return found;
      let home: Awaited<ReturnType<typeof fetchFrom>> = null;
      try {
        home = await fetchFrom(new URL(`https://${host}/`), HTML_MAX, run, true);
      } catch (e) {
        if (signal.aborted) throw e;
        if (e instanceof Refused) refusal ||= e.message;
      }
      if (home) {
        const html = new TextDecoder().decode(home.bytes);
        // Links elsewhere are skipped, not fetched: only this site's own https files are used.
        const own = iconLinks(html, home.url).filter(
          (u) => u.protocol === 'https:' && u.port === '' && hosts.includes(u.hostname)
        );
        for (const link of own.slice(0, MAX_LINKS)) {
          const icon = await tryImage(link);
          if (icon) return icon;
        }
      }
      const ico = await tryImage(new URL(`https://${host}/favicon.ico`));
      if (ico) return ico;
    }
  } catch {
    if (timeout.aborted) return { ok: false, status: 504, message: 'The site did not answer within 10 seconds' };
    return { ok: false, status: 499, message: 'Stopped' };
  }
  if (refusal) return { ok: false, status: 422, message: `No logo used from ${bare}: ${refusal}` };
  // Neither name gave any answer: no DNS record, no connection, or a TLS failure.
  if (!run.answered.size) return { ok: false, status: 502, message: 'That site could not be reached' };
  return { ok: false, status: 404, message: `No logo found on ${bare}` };
}

let lookups: Promise<unknown> = Promise.resolve();

/**
 * A name's IPv4 and IPv6 addresses, within `CONNECT_MS`. Fails when there are none. DNS is asked directly;
 * when that DNS server cannot be used (some machines run a local resolver c-ares cannot reach), the system
 * lookup is used instead, one at a time and each within `CONNECT_MS`, so lookups cannot pile up in Node's thread pool.
 */
export async function resolveName(host: string): Promise<string[]> {
  const resolver = new dns.Resolver({ timeout: CONNECT_MS, tries: 1 });
  const [v4, v6] = await Promise.allSettled([resolver.resolve4(host), resolver.resolve6(host)]);
  const all = [...(v4.status === 'fulfilled' ? v4.value : []), ...(v6.status === 'fulfilled' ? v6.value : [])];
  if (all.length) return all;
  const code = v4.status === 'rejected' ? (v4.reason as { code?: string }).code : '';
  if (code === 'ENOTFOUND' || code === 'ENODATA' || !code) throw new Error('No address');
  const next = lookups.then(() =>
    until(
      dns.lookup(host, { all: true, verbatim: true }).then((r) => r.map((a) => a.address)),
      AbortSignal.timeout(CONNECT_MS)
    )
  );
  lookups = next.catch(() => {});
  return next;
}

/**
 * https to an address that was already checked, with the site's name for TLS (SNI and certificate) and `Host`.
 * The certificate is always verified. `port` and `ca` are for tests with a local server.
 * Fails when no headers come within `connectMs`; the body is then bounded by the caller's signal.
 */
export function httpsGet({
  port = 443,
  ca,
  connectMs = CONNECT_MS
}: { port?: number; ca?: SecureContextOptions['ca']; connectMs?: number } = {}): LogoDeps['get'] {
  return (url, address, signal) =>
    new Promise((resolve, reject) => {
      const req = https.request(
        {
          host: address,
          servername: url.hostname,
          port,
          path: `${url.pathname}${url.search}`,
          method: 'GET',
          agent: false,
          rejectUnauthorized: true,
          ...(ca ? { ca } : {}),
          signal,
          headers: {
            host: url.hostname,
            accept: 'image/*,text/html;q=0.9',
            'accept-encoding': 'identity',
            'user-agent': 'PortfolioForge-logo'
          }
        },
        (res) => {
          clearTimeout(timer);
          resolve({ status: res.statusCode ?? 0, location: res.headers.location, body: res });
        }
      );
      const timer = setTimeout(() => req.destroy(new Error('No answer from that address')), connectMs);
      req.on('error', (e) => {
        clearTimeout(timer);
        reject(e);
      });
      req.end();
    });
}

/** The real network: DNS, then https to the checked address. */
export const NETWORK: LogoDeps = { resolve: resolveName, get: httpsGet() };
