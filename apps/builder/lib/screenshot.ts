import { isIP } from 'node:net';
import type { Browser, BrowserContext, BrowserContextOptions, Page, Request as PwRequest } from '@playwright/test';
import { domainOf, isPublic, resolveName } from './logo';

export const SHOT_TIMEOUT_MS = 20_000;
export const INSTALL_MESSAGE = 'Run pnpm exec playwright install chromium, then try again.';
const MAX_REDIRECTS = 5;

/** The project's live link: https, no port, no login, a domain name as `domainOf` takes it. A path is kept. */
export function linkOf(input: string): { url: URL } | { problem: string } {
  let s = input.trim();
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`;
  if (!/^https:\/\//i.test(s)) return { problem: 'Only https sites can be used' };
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return { problem: 'Type a link, like https://example.com' };
  }
  if (url.port !== '' || url.username || url.password) return { problem: 'Only https on the usual port is used' };
  if ('problem' in domainOf(url.hostname)) return { problem: 'Type a link, like https://example.com' };
  url.hash = '';
  return { url };
}

export type Resolve = (host: string) => Promise<string[]>;

/**
 * True when the browser may load `url`: https on the usual port, no login, and every address of its host
 * public. A request from a pop-up is never allowed. Each host is looked up once per run.
 */
export function requestFilter(resolve: Resolve) {
  const hosts = new Map<string, Promise<boolean>>();
  return async ({ url, popup }: { url: string; popup: boolean }): Promise<boolean> => {
    if (popup) return false;
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      return false;
    }
    if (u.protocol !== 'https:' || u.port !== '' || u.username || u.password) return false;
    const host = u.hostname.replace(/^\[|\]$/g, '');
    if (isIP(host)) return isPublic(host);
    let ok = hosts.get(host);
    if (!ok) {
      ok = resolve(host).then(
        (all) => all.length > 0 && all.every(isPublic),
        () => false
      );
      hosts.set(host, ok);
    }
    return ok;
  };
}

type Answer = { status: number; location?: string };

/**
 * Follows redirects by hand, checking every link with `allowed` before it is fetched: the browser itself
 * would follow them without asking the filter. Returns the last answer, or null when a link is refused.
 */
export async function follow<A extends Answer>(
  start: string,
  get: (url: string) => Promise<A>,
  allowed: (url: string) => Promise<boolean>
): Promise<{ url: string; answer: A } | null> {
  let url = start;
  for (let hop = 0; ; hop++) {
    if (!(await allowed(url))) return null;
    const answer = await get(url);
    if (answer.status >= 300 && answer.status < 400 && answer.location) {
      if (hop >= MAX_REDIRECTS) return null;
      url = new URL(answer.location, url).href;
      continue;
    }
    return { url, answer };
  }
}

export type Shot = { type: 'image/jpeg'; data: string; width: number; height: number };
export type ShotResult = { ok: true; desktop: Shot; phone: Shot } | { ok: false; status: number; message: string };
export type ShotDeps = { launch: () => Promise<Browser>; resolve: Resolve; timeoutMs?: number };

const DESKTOP: BrowserContextOptions = { viewport: { width: 1440, height: 900 } };
const PHONE: BrowserContextOptions = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

/** Thrown when the site led the browser to a link that is not allowed. */
class Refused extends Error {}
/** Thrown when the page itself redirects to a link that is not public https. */
class Blocked extends Error {}

// No prefetching of names a page only mentions; no QUIC, so WebTransport (which skips the filter) cannot connect.
// A dead proxy, loopback too: whatever the route below does not answer (a worker's or a WebSocketStream's
// WebSocket) cannot connect. The route answers through Playwright's own client, which skips this proxy.
export const BROWSER_ARGS = [
  '--dns-prefetch-disable',
  '--disable-quic',
  '--proxy-server=http://127.0.0.1:9',
  '--proxy-bypass-list=<-loopback>'
];

export const launch = async () =>
  (await import('@playwright/test')).chromium.launch({
    args: BROWSER_ARGS
  });

/** A context with nothing kept and nothing granted; every request goes through the filter. */
export async function context(browser: Browser, size: BrowserContextOptions, allow: ReturnType<typeof requestFilter>) {
  const ctx: BrowserContext = await browser.newContext({
    ...size,
    reducedMotion: 'reduce',
    acceptDownloads: false,
    permissions: [],
    serviceWorkers: 'block',
    ignoreHTTPSErrors: false
  });
  const ours: { page?: Page } = {};
  const fromPage = (req: PwRequest) => {
    try {
      return req.frame().page() === ours.page;
    } catch {
      // A pop-up's first request has no frame yet.
      return false;
    }
  };
  // WebSockets, WebRTC and WebTransport skip the request filter, so they are turned off.
  await ctx.routeWebSocket(/.*/, (ws) => ws.close());
  await ctx.addInitScript(() => {
    for (const k of ['RTCPeerConnection', 'webkitRTCPeerConnection', 'RTCDataChannel', 'WebTransport'])
      Reflect.deleteProperty(window, k);
  });
  await ctx.route('**/*', async (route) => {
    try {
      // route.fetch holds a whole answer in memory, so the largest kind, audio and video, is never fetched.
      // shortcut: a huge picture or script is still held until the time limit; a byte cap needs our own fetch.
      if (route.request().resourceType() === 'media') return await route.abort('blockedbyclient');
      const popup = !fromPage(route.request());
      const got = await follow(
        route.request().url(),
        async (url) => {
          // shortcut: route.fetch looks the name up again in Playwright's own Node client (not Chromium, so
          // --host-resolver-rules cannot pin it), so a rebinding name could swap the checked address before the
          // connect; certificates are still checked. Pin it when Playwright's fetch takes a lookup or an address.
          const res = await route.fetch({ url, maxRedirects: 0 });
          return { status: res.status(), location: res.headers().location, res };
        },
        (url) => allow({ url, popup })
      );
      if (!got) return await route.abort('blockedbyclient');
      await route.fulfill({ response: got.answer.res });
    } catch {
      await route.abort('failed').catch(() => {});
    }
  });
  const page = (ours.page = await ctx.newPage());
  // No pop-ups: any page after this one is closed at once (listened for only now, or it would close this one).
  ctx.on('page', (p) => {
    if (p !== page) void p.close().catch(() => {});
  });
  page.on('dialog', (d) => void d.dismiss().catch(() => {}));
  return page;
}

async function shoot(
  browser: Browser,
  url: string,
  size: BrowserContextOptions,
  allow: ReturnType<typeof requestFilter>
) {
  const page = await context(browser, size, allow);
  try {
    // The page's own redirects are followed (and checked) first, so it opens at its final address and its
    // relative links resolve there. The route below fulfils a redirect's last answer under the first address.
    const final = await follow(
      url,
      async (u) => {
        const r = await page.request.fetch(u, { maxRedirects: 0 });
        const answer = { status: r.status(), location: r.headers().location };
        await r.dispose();
        return answer;
      },
      (u) => allow({ url: u, popup: false })
    );
    if (!final) throw new Blocked();
    const res = await page.goto(final.url, { waitUntil: 'load', timeout: 0 });
    if (!res) throw new Refused('The page did not load');
    if (res.status() >= 400) throw new Refused(`The page answered ${res.status()}`);
    await page.waitForTimeout(1000);
    const bytes = await page.screenshot({ type: 'jpeg', quality: 90, animations: 'disabled' });
    const { width, height } = size.viewport!;
    return { type: 'image/jpeg' as const, data: bytes.toString('base64'), width, height };
  } finally {
    await page
      .context()
      .close()
      .catch(() => {});
  }
}

const missingBrowser = (e: unknown) =>
  /Executable doesn't exist|playwright install/i.test(e instanceof Error ? e.message : String(e));

/**
 * Opens a project's live link in a hidden Chromium on this computer and takes one desktop and one phone
 * picture of the first screen. Every request goes through `requestFilter`; 20 s in all; nothing is saved.
 */
export async function takeShots(
  input: string,
  deps: ShotDeps = { launch, resolve: resolveName },
  cancel?: AbortSignal
): Promise<ShotResult> {
  const link = linkOf(input);
  if ('problem' in link) return { ok: false, status: 400, message: link.problem };
  const timeout = AbortSignal.timeout(deps.timeoutMs ?? SHOT_TIMEOUT_MS);
  const signal = cancel ? AbortSignal.any([cancel, timeout]) : timeout;
  let browser: Browser | undefined;
  const stop = () => void browser?.close().catch(() => {});
  signal.addEventListener('abort', stop, { once: true });
  try {
    // The browser starts first, so a missing one is told before any name is looked up.
    const launching = deps.launch();
    // Stopped while it was starting: it is closed as soon as it is up.
    void launching.then(
      (b) => {
        if (signal.aborted) void b.close().catch(() => {});
      },
      () => {}
    );
    browser = await Promise.race([
      launching,
      new Promise<never>((_, reject) => {
        if (signal.aborted) reject(signal.reason);
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      })
    ]);
    const allow = requestFilter(deps.resolve);
    const host = link.url.hostname;
    const addresses = await deps.resolve(host).catch(() => []);
    if (!addresses.length) return { ok: false, status: 502, message: 'That site could not be reached' };
    if (!addresses.every(isPublic))
      return { ok: false, status: 422, message: 'That site is not on the public internet' };
    const url = link.url.href;
    const [desktop, phone] = await Promise.all([
      shoot(browser, url, DESKTOP, allow),
      shoot(browser, url, PHONE, allow)
    ]);
    return { ok: true, desktop, phone };
  } catch (e) {
    if (timeout.aborted) return { ok: false, status: 504, message: 'The site did not load within 20 seconds' };
    if (cancel?.aborted) return { ok: false, status: 499, message: 'Stopped' };
    if (missingBrowser(e)) return { ok: false, status: 503, message: INSTALL_MESSAGE };
    if (e instanceof Refused) return { ok: false, status: 502, message: e.message };
    if (e instanceof Blocked || /ERR_BLOCKED_BY_CLIENT/.test(String(e)))
      return { ok: false, status: 422, message: 'The site led to a link that is not public https' };
    return { ok: false, status: 502, message: 'That site could not be opened' };
  } finally {
    signal.removeEventListener('abort', stop);
    await browser?.close().catch(() => {});
  }
}
