import fs from 'node:fs';
import https from 'node:https';
import net from 'node:net';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import type { TLSSocket } from 'node:tls';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { domainOf, findLogo, httpsGet, iconLinks, icoPng, isPublic, type Fetched, type LogoDeps } from './logo';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

type Answer = {
  status?: number;
  location?: string;
  body?: Uint8Array | string;
  chunks?: number;
  wait?: boolean;
  stall?: boolean;
};

/** A local fake of DNS and https: no real network. Records every connection as "url@address". */
function fake(dns: Record<string, string[]>, site: Record<string, Answer>, timeoutMs?: number) {
  const calls: string[] = [];
  const deps: LogoDeps = {
    timeoutMs,
    resolve: async (host) => dns[host] ?? [],
    get: (url, address, signal) => {
      calls.push(`${url.href}@${address}`);
      const a = site[url.href] ?? { status: 404 };
      if (a.wait)
        return new Promise<Fetched>((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
      const bytes = typeof a.body === 'string' ? Buffer.from(a.body) : (a.body ?? new Uint8Array());
      const body = (async function* () {
        for (let i = 0; i < (a.chunks ?? 1); i++) yield bytes;
        if (a.stall) await new Promise(() => {});
      })();
      return Promise.resolve({ status: a.status ?? 200, location: a.location, body });
    }
  };
  return { deps, calls };
}

const PUBLIC = { 'example.com': ['93.184.215.14'], 'www.example.com': ['93.184.215.14'] };

describe('isPublic', () => {
  it('refuses local, private and special addresses', () => {
    for (const a of [
      '127.0.0.1',
      '10.1.2.3',
      '172.16.0.1',
      '172.31.255.255',
      '192.168.1.1',
      '169.254.169.254',
      '0.0.0.0',
      '100.64.0.1',
      '224.0.0.1',
      '255.255.255.255',
      '::1',
      '::',
      'fc00::1',
      'fd12:3456::1',
      'fe80::1',
      'ff02::1',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      '::ffff:10.0.0.1',
      '64:ff9b::7f00:1',
      '2001:db8::1',
      'not-an-address'
    ])
      expect(isPublic(a), a).toBe(false);
  });

  it('allows public addresses', () => {
    for (const a of ['93.184.215.14', '8.8.8.8', '172.32.0.1', '2606:4700::1111', '2a00:1450::1'])
      expect(isPublic(a), a).toBe(true);
  });
});

describe('domainOf', () => {
  it('takes a domain, with or without https://', () => {
    expect(domainOf(' Example.com ')).toEqual({ host: 'example.com' });
    expect(domainOf('https://www.example.com/')).toEqual({ host: 'www.example.com' });
  });

  it('refuses http, IP addresses, ports, paths and names without a dot', () => {
    expect(domainOf('http://example.com')).toEqual({ problem: 'Only https sites can be used' });
    expect(domainOf('ftp://example.com')).toHaveProperty('problem');
    for (const bad of ['127.0.0.1', '[::1]', 'localhost', 'example.com:8443', 'example.com/logo', 'a@example.com', ''])
      expect(domainOf(bad), bad).toHaveProperty('problem');
  });
});

describe('iconLinks', () => {
  it('lists apple-touch-icon first, then the largest icon; an SVG counts as large, a zipped one is skipped', () => {
    const page = new URL('https://example.com/');
    const html = `<link rel="icon" href="/small.png" sizes="16x16"><link rel="icon" type="image/svg+xml" href="/a.svg">
      <link href='/big.png' rel='icon' sizes='192x192'><link rel="apple-touch-icon" href="/touch.png"><link rel="icon" href="/b.svgz">`;
    expect(iconLinks(html, page).map((u) => u.pathname)).toEqual(['/touch.png', '/a.svg', '/big.png', '/small.png']);
  });
});

describe('findLogo', () => {
  it('returns a PNG it finds, without saving anything', async () => {
    const { deps, calls } = fake(PUBLIC, { 'https://example.com/apple-touch-icon.png': { body: PNG } });
    const got = await findLogo('example.com', deps);
    expect(got).toMatchObject({ ok: true, info: { ext: 'png', width: 1, height: 1 } });
    expect(calls).toEqual(['https://example.com/apple-touch-icon.png@93.184.215.14']);
  });

  it('follows an icon link on the home page, on the same domain only', async () => {
    const { deps, calls } = fake(PUBLIC, {
      'https://example.com/': {
        body: '<link rel="icon" href="https://cdn.example.net/x.png"><link rel="icon" href="/i/logo.png">'
      },
      'https://example.com/i/logo.png': { body: PNG }
    });
    expect((await findLogo('example.com', deps)).ok).toBe(true);
    expect(calls.some((c) => c.includes('example.net'))).toBe(false);
  });

  it('uses favicon.ico only when it holds PNG data', async () => {
    const ico = fake(PUBLIC, { 'https://example.com/favicon.ico': { body: new Uint8Array([0, 0, 1, 0, 1, 0]) } });
    expect(await findLogo('example.com', ico.deps)).toEqual({
      ok: false,
      status: 404,
      message: 'No logo found on example.com'
    });
    const png = fake(PUBLIC, { 'https://example.com/favicon.ico': { body: PNG } });
    expect((await findLogo('example.com', png.deps)).ok).toBe(true);
  });

  it('refuses http and local or private addresses, and never connects to them', async () => {
    const none = fake(PUBLIC, {});
    expect(await findLogo('http://example.com', none.deps)).toMatchObject({ ok: false, status: 400 });
    expect(await findLogo('127.0.0.1', none.deps)).toMatchObject({ ok: false, status: 400 });
    for (const address of [
      '127.0.0.1',
      '10.0.0.5',
      '172.20.1.1',
      '192.168.0.10',
      '169.254.169.254',
      '::1',
      'fc00::5',
      'fe80::5',
      '::ffff:127.0.0.1'
    ]) {
      const { deps, calls } = fake(
        { 'example.com': [address], 'www.example.com': [address] },
        { 'https://example.com/apple-touch-icon.png': { body: PNG } }
      );
      const got = await findLogo('example.com', deps);
      expect(got, address).toMatchObject({ ok: false, message: expect.stringContaining('not on the public internet') });
      expect(calls, address).toEqual([]);
    }
  });

  it('refuses a name with one private address among public ones', async () => {
    const { deps, calls } = fake(
      { 'example.com': ['93.184.215.14', '10.0.0.1'] },
      { 'https://example.com/apple-touch-icon.png': { body: PNG } }
    );
    expect((await findLogo('example.com', deps)).ok).toBe(false);
    expect(calls).toEqual([]);
  });

  it('checks every redirect: a private address, another domain, http, too many', async () => {
    const icon = 'https://example.com/apple-touch-icon.png';
    const cases: Record<string, Answer>[] = [
      { [icon]: { status: 302, location: 'https://www.example.com/x.png' } },
      { [icon]: { status: 301, location: 'https://evil.example.net/x.png' } },
      { [icon]: { status: 307, location: 'http://example.com/x.png' } },
      { [icon]: { status: 302, location: 'https://example.com:8443/x.png' } }
    ];
    const dns = {
      'example.com': ['93.184.215.14'],
      'www.example.com': ['192.168.1.1'],
      'evil.example.net': ['1.1.1.1']
    };
    for (const site of cases) {
      const { deps, calls } = fake(dns, site);
      expect((await findLogo('example.com', deps)).ok).toBe(false);
      expect(calls.some((c) => /192\.168|evil|http:|8443/.test(c))).toBe(false);
    }
    const loop = fake(PUBLIC, {
      [icon]: { status: 302, location: '/a' },
      'https://example.com/a': { status: 302, location: '/b' },
      'https://example.com/b': { status: 302, location: '/c' },
      'https://example.com/c': { status: 302, location: '/d' },
      'https://example.com/d': { body: PNG }
    });
    const got = await findLogo('example.com', loop.deps);
    expect(got.ok).toBe(false);
    expect(loop.calls.some((c) => c.startsWith('https://example.com/d@'))).toBe(false);
  });

  it('tries the next checked address when one does not connect', async () => {
    const { deps, calls } = fake(
      { 'example.com': ['2606:4700::1111', '93.184.215.14'] },
      { 'https://example.com/apple-touch-icon.png': { body: PNG } }
    );
    const get = deps.get;
    deps.get = (url, address, signal) =>
      address.includes(':')
        ? (calls.push(`fail@${address}`), Promise.reject(new Error('ENETUNREACH')))
        : get(url, address, signal);
    expect((await findLogo('example.com', deps)).ok).toBe(true);
    expect(calls).toEqual(['fail@2606:4700::1111', 'https://example.com/apple-touch-icon.png@93.184.215.14']);
  });

  it('follows a redirect to the www. form', async () => {
    const { deps } = fake(PUBLIC, {
      'https://example.com/apple-touch-icon.png': {
        status: 301,
        location: 'https://www.example.com/apple-touch-icon.png'
      },
      'https://www.example.com/apple-touch-icon.png': { body: PNG }
    });
    expect((await findLogo('example.com', deps)).ok).toBe(true);
  });

  it('stops reading a picture over 5 MB', async () => {
    const big = new Uint8Array(1_000_000);
    big.set(PNG);
    const { deps } = fake(PUBLIC, { 'https://example.com/apple-touch-icon.png': { body: big, chunks: 6 } });
    expect(await findLogo('example.com', deps)).toMatchObject({
      ok: false,
      message: expect.stringContaining('over 5 MB')
    });
  });

  it('refuses a file that is not a picture, and a page with an SVG inside it', async () => {
    const page = '<!doctype html><html><body><svg viewBox="0 0 1 1"></svg></body></html>';
    for (const body of ['<html>not a picture</html>', page]) {
      const { deps } = fake(PUBLIC, {
        'https://example.com/apple-touch-icon.png': { body },
        'https://example.com/': { body: '<link rel="icon" href="/logo.svg" type="image/svg+xml">' },
        'https://example.com/logo.svg': { body: page },
        'https://example.com/favicon.ico': { body }
      });
      expect(await findLogo('example.com', deps)).toMatchObject({ ok: false, status: 404 });
    }
  });

  it('an address that does not connect is tried last for the next file, so its wait is paid once', async () => {
    const calls: string[] = [];
    const deps: LogoDeps = {
      resolve: async () => ['2001:4860::1', '93.184.215.14'],
      get: async (url, address) => {
        calls.push(address);
        if (address === '2001:4860::1') throw new Error('No answer from that address');
        const body = url.pathname === '/favicon.ico' ? PNG : Buffer.from('<html></html>');
        return {
          status: url.pathname === '/' ? 200 : url.pathname === '/favicon.ico' ? 200 : 404,
          body: (async function* () {
            yield body;
          })()
        };
      }
    };
    expect(await findLogo('example.com', deps)).toMatchObject({ ok: true });
    expect(calls.filter((a) => a === '2001:4860::1')).toHaveLength(1);
  });

  it('takes a PNG icon that carries camera data: the builder draws it again before upload', async () => {
    const exif = Buffer.concat([
      PNG.subarray(0, 33),
      Buffer.from([0, 0, 0, 0]),
      Buffer.from('eXIf'),
      Buffer.alloc(4),
      PNG.subarray(33)
    ]);
    const { deps } = fake(PUBLIC, { 'https://example.com/apple-touch-icon.png': { body: exif } });
    expect(await findLogo('example.com', deps)).toMatchObject({ ok: true, info: { ext: 'png', width: 1, height: 1 } });
  });

  it('takes an SVG icon file, with its size from its viewBox; it is only shown and drawn, never run', async () => {
    const svg = `<?xml version="1.0"?>\n<!-- logo -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32"><script>alert(1)</script></svg>`;
    const { deps } = fake(PUBLIC, {
      'https://example.com/': { body: '<link rel="icon" href="/logo.svg" type="image/svg+xml">' },
      'https://example.com/logo.svg': { body: svg }
    });
    const found = await findLogo('example.com', deps);
    expect(found).toMatchObject({ ok: true, info: { ext: 'svg', width: 64, height: 32 } });
    expect(found.ok && new TextDecoder().decode(found.bytes)).toBe(svg);
    // An SVG with no size of its own is a square.
    const { deps: bare } = fake(PUBLIC, { 'https://example.com/apple-touch-icon.png': { body: SVG } });
    expect(await findLogo('example.com', bare)).toMatchObject({ ok: true, info: { ext: 'svg', width: 512 } });
  });

  it('gives up on a slow server when the time runs out', async () => {
    const { deps } = fake(PUBLIC, { 'https://example.com/apple-touch-icon.png': { wait: true } }, 50);
    expect(await findLogo('example.com', deps)).toEqual({
      ok: false,
      status: 504,
      message: 'The site did not answer within 10 seconds'
    });
  });

  it('gives up on a server that stalls after its headers', async () => {
    const { deps } = fake(PUBLIC, { 'https://example.com/apple-touch-icon.png': { body: PNG, stall: true } }, 50);
    expect(await findLogo('example.com', deps)).toMatchObject({ ok: false, status: 504 });
  });

  it('says so when the site cannot be reached', async () => {
    const { deps } = fake({}, {});
    expect(await findLogo('example.com', deps)).toEqual({
      ok: false,
      status: 502,
      message: 'That site could not be reached'
    });
  });

  it('takes the PNG out of a favicon.ico', async () => {
    const { deps } = fake(PUBLIC, {
      'https://example.com/favicon.ico': {
        body: ico([
          [16, BMP],
          [32, PNG]
        ])
      }
    });
    expect(await findLogo('example.com', deps)).toMatchObject({ ok: true, info: { ext: 'png', width: 1, height: 1 } });
  });
});

// A BMP-style entry (not a PNG): it must be skipped.
const BMP = new Uint8Array(40).fill(7);

/** An invented ICO file: a directory of [side, data] entries, then the data. */
function ico(entries: [number, Uint8Array][]) {
  const head = 6 + 16 * entries.length;
  const out = new Uint8Array(head + entries.reduce((n, [, d]) => n + d.length, 0));
  const view = new DataView(out.buffer);
  view.setUint16(2, 1, true);
  view.setUint16(4, entries.length, true);
  let at = head;
  entries.forEach(([side, data], i) => {
    out[6 + 16 * i] = side;
    out[7 + 16 * i] = side;
    view.setUint32(6 + 16 * i + 8, data.length, true);
    view.setUint32(6 + 16 * i + 12, at, true);
    out.set(data, at);
    at += data.length;
  });
  return out;
}

describe('icoPng', () => {
  it('picks the largest PNG entry and skips BMP entries', () => {
    const big = Buffer.concat([PNG, Buffer.from([0])]);
    expect(
      icoPng(
        ico([
          [16, PNG],
          [0, big],
          [48, BMP]
        ])
      )
    ).toEqual(new Uint8Array(big));
    expect(icoPng(ico([[16, BMP]]))).toBeNull();
    expect(icoPng(PNG)).toBeNull();
  });
});

// A local https server on 127.0.0.1 with an invented, self-signed certificate for logo.example.com
// (fixtures/logo-test.crt, test only). It checks the real transport, not a fake.
describe('httpsGet', () => {
  const cert = fs.readFileSync(path.join(__dirname, 'fixtures', 'logo-test.crt'));
  const key = fs.readFileSync(path.join(__dirname, 'fixtures', 'logo-test.key'));
  const seen: { host?: string; servername?: string | false | null }[] = [];
  const server = https.createServer({ cert, key }, (req, res) => {
    seen.push({ host: req.headers.host, servername: (req.socket as TLSSocket).servername });
    res.end(PNG);
  });
  const silent = net.createServer(() => {});
  let port = 0;
  let silentPort = 0;
  beforeAll(async () => {
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    await new Promise<void>((r) => silent.listen(0, '127.0.0.1', r));
    port = (server.address() as AddressInfo).port;
    silentPort = (silent.address() as AddressInfo).port;
  });
  afterAll(() => {
    server.close();
    silent.close();
  });
  const url = new URL('https://logo.example.com/apple-touch-icon.png');
  const signal = () => AbortSignal.timeout(5000);

  it('refuses a certificate it cannot verify', async () => {
    await expect(httpsGet({ port })(url, '127.0.0.1', signal())).rejects.toThrow(/self[- ]signed/i);
  });

  it('connects to the given address and sends the name as SNI and Host', async () => {
    const res = await httpsGet({ port, ca: cert })(url, '127.0.0.1', signal());
    expect(res.status).toBe(200);
    const chunks: Uint8Array[] = [];
    for await (const c of res.body) chunks.push(c);
    expect(Buffer.concat(chunks)).toEqual(PNG);
    expect(seen.at(-1)).toEqual({ host: 'logo.example.com', servername: 'logo.example.com' });
  });

  it('refuses a certificate for another name', async () => {
    await expect(
      httpsGet({ port, ca: cert })(new URL('https://other.example.com/'), '127.0.0.1', signal())
    ).rejects.toThrow(/altnames|does not match/i);
  });

  it('gives up on an address that does not answer', async () => {
    await expect(httpsGet({ port: silentPort, connectMs: 100 })(url, '127.0.0.1', signal())).rejects.toThrow(
      'No answer from that address'
    );
  });
});
