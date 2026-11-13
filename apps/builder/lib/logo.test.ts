import { describe, expect, it } from 'vitest';
import { domainOf, findLogo, iconLinks, isPublic, type Fetched, type LogoDeps } from './logo';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

type Answer = { status?: number; location?: string; body?: Uint8Array | string; chunks?: number; wait?: boolean };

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
  it('lists apple-touch-icon first, then the largest icon, and never an SVG', () => {
    const page = new URL('https://example.com/');
    const html = `<link rel="icon" href="/small.png" sizes="16x16"><link rel="icon" type="image/svg+xml" href="/a.svg">
      <link href='/big.png' rel='icon' sizes='192x192'><link rel="apple-touch-icon" href="/touch.png"><link rel="icon" href="/b.svg">`;
    expect(iconLinks(html, page).map((u) => u.pathname)).toEqual(['/touch.png', '/big.png', '/small.png']);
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

  it('refuses a file that is not a picture, and an SVG', async () => {
    for (const body of ['<html>not a picture</html>', SVG]) {
      const { deps } = fake(PUBLIC, {
        'https://example.com/apple-touch-icon.png': { body },
        'https://example.com/': { body: '<link rel="icon" href="/logo.svg" type="image/svg+xml">' },
        'https://example.com/logo.svg': { body: SVG },
        'https://example.com/favicon.ico': { body }
      });
      expect(await findLogo('example.com', deps)).toMatchObject({ ok: false, status: 404 });
    }
  });

  it('gives up on a slow server when the time runs out', async () => {
    const { deps } = fake(PUBLIC, { 'https://example.com/apple-touch-icon.png': { wait: true } }, 50);
    expect(await findLogo('example.com', deps)).toEqual({
      ok: false,
      status: 504,
      message: 'The site did not answer within 10 seconds'
    });
  });
});
