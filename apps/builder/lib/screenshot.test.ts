import { describe, expect, it } from 'vitest';
import { follow, INSTALL_MESSAGE, linkOf, requestFilter, takeShots } from './screenshot';

// A fake DNS: no test looks a real name up.
const DNS: Record<string, string[]> = {
  'example.com': ['93.184.215.14'],
  'cdn.example.com': ['93.184.215.15', '2606:2800:21f:cb07:6820:80da:af6b:8b2c'],
  'inside.example.com': ['10.0.0.5'],
  'mixed.example.com': ['93.184.215.14', '127.0.0.1']
};
const resolve = async (host: string) => {
  const found = DNS[host];
  if (!found) throw new Error('No address');
  return found;
};

describe('linkOf', () => {
  it('takes an https link with a path, and a bare domain', () => {
    expect(linkOf('https://example.com/app?x=1#top')).toEqual({ url: new URL('https://example.com/app?x=1') });
    expect(linkOf(' example.com ')).toEqual({ url: new URL('https://example.com/') });
  });

  it('refuses other schemes, ports, logins and odd names', () => {
    for (const bad of ['http://example.com', 'file:///c:/x', 'https://example.com:8443/', 'https://a:b@example.com/'])
      expect(linkOf(bad)).toHaveProperty('problem');
    expect(linkOf('https://localhost/')).toHaveProperty('problem');
    expect(linkOf('https://127.0.0.1/')).toHaveProperty('problem');
  });
});

describe('requestFilter', () => {
  const allow = requestFilter(resolve);
  const ask = (url: string, popup = false) => allow({ url, popup });

  it('allows a public https request', async () => {
    expect(await ask('https://example.com/')).toBe(true);
    expect(await ask('https://cdn.example.com/app.js')).toBe(true);
  });

  it('blocks a private address, by name or as a number', async () => {
    expect(await ask('https://inside.example.com/')).toBe(false);
    expect(await ask('https://mixed.example.com/')).toBe(false);
    expect(await ask('https://10.0.0.5/')).toBe(false);
    expect(await ask('https://[::1]/')).toBe(false);
    expect(await ask('https://unknown.example.com/')).toBe(false);
  });

  it('blocks http, other ports, logins and other schemes', async () => {
    expect(await ask('http://example.com/')).toBe(false);
    expect(await ask('https://example.com:8443/')).toBe(false);
    expect(await ask('https://a:b@example.com/')).toBe(false);
    expect(await ask('ws://example.com/')).toBe(false);
    expect(await ask('file:///etc/passwd')).toBe(false);
  });

  it('blocks every request from a pop-up', async () => {
    expect(await ask('https://example.com/', true)).toBe(false);
  });
});

describe('follow', () => {
  const allowed = (url: string) => requestFilter(resolve)({ url, popup: false });

  it('checks every redirect and blocks one to http', async () => {
    const seen: string[] = [];
    const get = async (url: string) => {
      seen.push(url);
      return url === 'https://example.com/' ? { status: 302, location: 'http://example.com/' } : { status: 200 };
    };
    expect(await follow('https://example.com/', get, allowed)).toBeNull();
    expect(seen).toEqual(['https://example.com/']);
  });

  it('blocks a redirect to a private address and follows a public one', async () => {
    const hops: Record<string, { status: number; location?: string }> = {
      'https://example.com/': { status: 301, location: '/en/' },
      'https://example.com/en/': { status: 200 },
      'https://cdn.example.com/': { status: 307, location: 'https://inside.example.com/' }
    };
    const get = async (url: string) => hops[url]!;
    expect(await follow('https://example.com/', get, allowed)).toEqual({
      url: 'https://example.com/en/',
      answer: { status: 200 }
    });
    expect(await follow('https://cdn.example.com/', get, allowed)).toBeNull();
  });

  it('stops a redirect loop', async () => {
    const get = async () => ({ status: 302, location: 'https://example.com/' });
    expect(await follow('https://example.com/', get, allowed)).toBeNull();
  });
});

describe('takeShots', () => {
  const missing = async () => {
    throw new Error("browserType.launch: Executable doesn't exist at C:\\pw\\chromium\\chrome.exe");
  };

  it('refuses a bad link before the browser starts', async () => {
    let started = false;
    const launch = async () => {
      started = true;
      return missing();
    };
    expect(await takeShots('http://example.com', { launch, resolve })).toMatchObject({ ok: false, status: 400 });
    expect(started).toBe(false);
  });

  it('tells how to install Chromium when it is missing', async () => {
    expect(await takeShots('https://example.com', { launch: missing, resolve })).toEqual({
      ok: false,
      status: 503,
      message: INSTALL_MESSAGE
    });
  });

  it('stops at the time limit and on Cancel', async () => {
    const never = () => new Promise<never>(() => {});
    expect(await takeShots('https://example.com', { launch: never, resolve, timeoutMs: 20 })).toMatchObject({
      status: 504
    });
    const stop = new AbortController();
    const run = takeShots('https://example.com', { launch: never, resolve }, stop.signal);
    stop.abort();
    expect(await run).toMatchObject({ status: 499 });
  });
});
