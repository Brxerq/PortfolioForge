import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { chromium } from '@playwright/test';
import { describe, expect, it } from 'vitest';
import { BROWSER_ARGS, context, follow, INSTALL_MESSAGE, launch, linkOf, requestFilter, takeShots } from './screenshot';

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

// A page that tries every way to open a WebSocket past the route: from the page, a dedicated, shared and service
// worker, and workers inside a served, a srcdoc and a fresh about:blank frame. Each try asks a different path.
const blob = (path: string) => `URL.createObjectURL(new Blob(["try{new WebSocket('ws://HOST${path}')}catch(e){}"]))`;
const tries = (prefix: string) => `
  try { new Worker(${blob(`/${prefix}-worker`)}); } catch {}
  try { new SharedWorker(${blob(`/${prefix}-shared`)}); } catch {}
`;
const PAGE = `<!doctype html><title>Shot page</title><body style="background:#123">Ready
<script>{
  try { new WebSocket('ws://HOST/page'); } catch {}
  try { new WebSocketStream('ws://HOST/page-stream'); } catch {}
  ${tries('page')}
  navigator.serviceWorker?.register('http://HOST/sw.js').catch(() => {});
  try { new Worker('http://HOST/w.js'); } catch {}
  const blank = document.createElement('iframe');
  document.body.append(blank);
  try { new blank.contentWindow.Worker(${blob('/blank-worker')}); } catch {}
  const doc = document.createElement('iframe');
  doc.srcdoc = '<script>' + ${JSON.stringify(tries('srcdoc'))} + '<\\/script>';
  document.body.append(doc);
  const served = document.createElement('iframe');
  served.src = 'http://HOST/frame';
  document.body.append(served);
}</script>`;

const hasChromium = existsSync(chromium.executablePath());

async function listen(server: Server): Promise<number> {
  for (let port = 5501; port <= 5599; port++) {
    const ok = await new Promise<boolean>((done) => {
      server.once('error', () => done(false));
      server.listen(port, '127.0.0.1', () => done(true));
    });
    if (ok) return port;
  }
  throw new Error('No free port in 5501-5599');
}

// Runs everywhere, also where the browser test below is skipped.
it('launches the browser behind a dead proxy, loopback included', () => {
  expect(BROWSER_ARGS).toEqual(
    expect.arrayContaining(['--proxy-server=http://127.0.0.1:9', '--proxy-bypass-list=<-loopback>'])
  );
});

// shortcut: needs the Playwright Chromium (CI installs it only for the e2e job), so it is skipped without one.
describe.skipIf(!hasChromium)('the screenshot browser', () => {
  it('opens no WebSocket from the page, a worker or a frame, and still takes the picture', async () => {
    const hits: string[] = [];
    let host = '';
    const fill = (s: string) => s.replaceAll('HOST', host);
    const server = createServer((req, res) => {
      hits.push(`http ${req.url}`);
      const js = { 'Content-Type': 'text/javascript' };
      if (req.url === '/') return res.writeHead(200, { 'Content-Type': 'text/html' }).end(fill(PAGE));
      if (req.url === '/frame')
        return res.writeHead(200, { 'Content-Type': 'text/html' }).end(fill(`<script>${tries('frame')}</script>`));
      if (req.url === '/w.js')
        return res
          .writeHead(200, js)
          .end(fill("try{new WebSocket('ws://HOST/url-worker')}catch(e){}; fetch('/from-worker');"));
      if (req.url === '/sw.js') return res.writeHead(200, js).end(fill("new WebSocket('ws://HOST/service-worker');"));
      res.writeHead(200).end('ok');
    });
    server.on('upgrade', (req, socket) => {
      hits.push(`ws ${req.url}`);
      const accept = createHash('sha1')
        .update(`${req.headers['sec-websocket-key']}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
        .digest('base64');
      socket.end(
        `HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`
      );
    });
    const port = await listen(server);
    host = `127.0.0.1:${port}`;
    const browser = await launch();
    try {
      const page = await context(browser, { viewport: { width: 640, height: 400 } }, async ({ url }) =>
        url.startsWith(`http://${host}/`)
      );
      // First the tries from the page's first document (about:blank), which no request made: Chromium does
      // not count it as public, so only our own blocks stand between it and this computer.
      await page.setContent(fill(PAGE));
      await page.waitForTimeout(2000);
      // Then a page the route served, as a real site is.
      await page.goto(`http://${host}/`, { waitUntil: 'load' });
      await page.waitForTimeout(2000);
      const shot = await page.screenshot({ type: 'jpeg' });
      expect(await page.title()).toBe('Shot page');
      expect(shot.length).toBeGreaterThan(1000);
      // A worker's own requests still go through the route.
      expect(hits).toContain('http /from-worker');
      expect(hits.filter((h) => h.startsWith('ws '))).toEqual([]);
    } finally {
      await browser.close();
      server.close();
    }
  }, 30_000);
});
