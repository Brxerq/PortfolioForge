import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { MARKER } from './folder';
import { handleVercel, type Fetch } from './vercel';
import { ownDomain, projectName } from './vercel-name';
import { markerText } from './write';

// The export itself is tested in export.test.ts: here it is a stand-in that writes a marker and its files.
const state = vi.hoisted(() => ({ dir: '', url: '' as string | undefined }));
vi.mock('./handler', async (importOriginal) => {
  const real = await importOriginal<typeof import('./handler')>();
  const { send } = await import('../body');
  return {
    ...real,
    savedConfig: async () => ({ config: { ...demoConfig, site: { ...demoConfig.site, url: state.url } } }),
    exportSite: async () => {
      const files = {
        'index.html': '<h1>Hassaan</h1>',
        'blog/index.html': '<h1>Blog</h1>',
        'DEPLOY.md': '# Deploy',
        'README.md': '# Site',
        '.nojekyll': 'x',
        '.github/workflows/pages.yml': 'on: push',
        'github-profile/README.md': '# Hassaan'
      };
      for (const [name, text] of Object.entries(files)) {
        mkdirSync(path.dirname(path.join(state.dir, name)), { recursive: true });
        writeFileSync(path.join(state.dir, name), text);
      }
      writeFileSync(path.join(state.dir, MARKER), markerText(files));
      return send({ dir: state.dir, files: 7, kept: [] });
    }
  };
});

const KEY = 'vercel-test-key-0000-abcd';
type Seen = { method: string; route: string; headers: Headers; body?: unknown; bytes?: string };

/** A fake api.vercel.com: `answer` picks a reply by the call; every call is kept in order. */
function fake(answer: (c: Seen) => [number, unknown] | undefined = () => undefined) {
  const calls: Seen[] = [];
  let polls = 0;
  const doFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    const headers = new Headers(init?.headers);
    const raw = init?.body;
    const c: Seen = { method: init?.method ?? 'GET', route: url.pathname + url.search, headers };
    if (raw instanceof Uint8Array) c.bytes = new TextDecoder().decode(raw);
    else if (typeof raw === 'string') c.body = JSON.parse(raw);
    calls.push(c);
    const [status, body] =
      answer(c) ??
      (c.route === '/v2/user'
        ? [200, { user: { username: 'hassaan', email: 'hassaan@example.com' } }]
        : c.route.startsWith('/v9/projects/portfolio') && c.method === 'GET' && !c.route.includes('domains')
          ? [404, { error: { code: 'not_found' } }]
          : c.route === '/v11/projects'
            ? [200, { id: 'prj_new' }]
            : c.route.includes('/domains')
              ? [200, { domains: [] }]
              : c.route === '/v2/files'
                ? [200, {}]
                : c.route.startsWith('/v13/deployments?')
                  ? [200, { id: 'dpl_1', readyState: 'QUEUED' }]
                  : c.route.startsWith('/v13/deployments/')
                    ? [200, { readyState: ++polls > 1 ? 'READY' : 'BUILDING' }]
                    : [500, {}]);
    return new Response(JSON.stringify(body), { status });
  }) as Fetch;
  return { calls, doFetch };
}

const request = (method: string, body?: unknown) =>
  new Request('http://localhost:4342/api/vercel', {
    method,
    headers: { host: 'localhost:4342', origin: 'http://localhost:4342' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
const answer = async (res: Response) => ({ status: res.status, body: (await res.json()) as Record<string, string> });

let scratch = '';
const settingsFile = () => path.join(scratch, 'settings.json');
const saveKey = (made: string[] = []) =>
  writeFileSync(settingsFile(), JSON.stringify({ providers: {}, vercel: { key: KEY, made } }));
beforeEach(() => {
  scratch = mkdtempSync(path.join(tmpdir(), 'pf-vercel-test-'));
  vi.stubEnv('PF_SETTINGS_FILE', settingsFile());
  state.dir = path.join(scratch, 'out');
  mkdirSync(state.dir);
  state.url = 'https://portfolio.vercel.app/';
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(scratch, { recursive: true, force: true });
});

describe('Vercel names', () => {
  it('takes Vercel project names only', () => {
    for (const n of ['portfolio', 'my.site', 'a_b-c', 'a--b', 'ab', 'a', '...']) expect(projectName(n)).toBe(true);
    for (const n of ['', '.', '..', 'Portfolio', 'a b', 'a---b', 'prj_x', 'a'.repeat(101), 3])
      expect(projectName(n)).toBe(false);
  });

  it('keeps an own root domain, never a GitHub Pages, Vercel or sub-path address', () => {
    expect(ownDomain('https://example.com')).toBe('https://example.com/');
    for (const u of [
      undefined,
      '',
      'https://x.github.io/',
      'https://x.vercel.app/',
      'https://example.com/p',
      'http://example.com'
    ])
      expect(ownDomain(u)).toBeNull();
  });
});

describe('Publish to Vercel', () => {
  it('asks Vercel nothing without a key, and never sends the key back', async () => {
    const f = fake();
    expect((await handleVercel(request('GET'), f.doFetch).then(answer)).body).toEqual({ hasKey: false });
    expect(f.calls).toHaveLength(0);

    const saved = await handleVercel(request('PUT', { key: KEY }), f.doFetch).then(answer);
    expect(saved.body).toEqual({ hasKey: true, login: 'hassaan', keyLast4: 'abcd' });
    expect(f.calls[0]!.headers.get('authorization')).toBe(`Bearer ${KEY}`);
    expect(JSON.parse(readFileSync(settingsFile(), 'utf8')).vercel.key).toBe(KEY);
    // Only the user name is read: the email Vercel sends is never passed on.
    expect(JSON.stringify(saved.body)).not.toContain('example.com');

    await handleVercel(request('PUT', { disconnect: true }), f.doFetch);
    expect(JSON.parse(readFileSync(settingsFile(), 'utf8')).vercel.key).toBeUndefined();
  });

  it('does not save a key Vercel refuses', async () => {
    const f = fake((c) => (c.route === '/v2/user' ? [403, { error: { code: 'forbidden' } }] : undefined));
    expect((await handleVercel(request('PUT', { key: KEY }), f.doFetch).then(answer)).body.error).toBe('badKey');
    expect(() => readFileSync(settingsFile())).toThrow();
  });

  it('makes a new project with no framework and no login wall, and keeps its id', async () => {
    saveKey();
    const f = fake();
    const r = await handleVercel(request('POST', { step: 'prepare', project: 'portfolio' }), f.doFetch).then(answer);
    expect(r.body).toEqual({ url: 'https://portfolio.vercel.app/', sure: false });
    const made = f.calls.find((c) => c.route === '/v11/projects')!;
    expect(made.body).toEqual({ name: 'portfolio', framework: null, ssoProtection: null });
    expect(JSON.parse(readFileSync(settingsFile(), 'utf8')).vercel.made).toEqual(['prj_new']);
  });

  it('answers the address Vercel gives the project', async () => {
    saveKey(['prj_new']);
    const f = fake((c) =>
      c.route === '/v9/projects/portfolio'
        ? [200, { id: 'prj_new' }]
        : c.route.includes('/domains')
          ? [200, { domains: [{ name: 'example.com' }, { name: 'portfolio-hassaan.vercel.app' }] }]
          : undefined
    );
    const r = await handleVercel(request('POST', { step: 'prepare', project: 'portfolio' }), f.doFetch).then(answer);
    expect(r.body).toEqual({ url: 'https://portfolio-hassaan.vercel.app/', sure: true });
    expect(f.calls.some((c) => c.route === '/v11/projects')).toBe(false);
  });

  it('never writes to a project the builder did not make', async () => {
    saveKey();
    const f = fake((c) => (c.route === '/v9/projects/portfolio' ? [200, { id: 'prj_theirs' }] : undefined));
    for (const step of ['prepare', 'deploy']) {
      const r = await handleVercel(request('POST', { step, project: 'portfolio' }), f.doFetch).then(answer);
      expect(r.body).toEqual({ error: 'taken', project: 'portfolio' });
    }
    expect(f.calls.every((c) => c.method === 'GET')).toBe(true);
  });

  it('builds only for a root address', async () => {
    saveKey(['prj_new']);
    state.url = 'https://hassaan.github.io/portfolio/';
    const f = fake((c) => (c.route === '/v9/projects/portfolio' ? [200, { id: 'prj_new' }] : undefined));
    const r = await handleVercel(request('POST', { step: 'deploy', project: 'portfolio' }), f.doFetch).then(answer);
    expect(r.body.error).toBe('address');
  });

  it('uploads only the site files, deploys them as they are to production and waits until it is online', async () => {
    saveKey(['prj_new']);
    const f = fake((c) => (c.route === '/v9/projects/portfolio' ? [200, { id: 'prj_new' }] : undefined));
    const r = await handleVercel(request('POST', { step: 'deploy', project: 'portfolio' }), f.doFetch).then(answer);
    expect(r.body).toEqual({ url: 'https://portfolio.vercel.app/' });

    const uploads = f.calls.filter((c) => c.route === '/v2/files');
    expect(uploads.map((c) => c.bytes).sort()).toEqual(['<h1>Blog</h1>', '<h1>Hassaan</h1>']);
    const sha = createHash('sha1').update('<h1>Hassaan</h1>').digest('hex');
    expect(uploads.some((c) => c.headers.get('x-vercel-digest') === sha)).toBe(true);

    const deployment = f.calls.find((c) => c.route.startsWith('/v13/deployments?'))!.body as Record<string, unknown>;
    expect(deployment).toMatchObject({
      name: 'portfolio',
      project: 'prj_new',
      target: 'production',
      projectSettings: { framework: null, buildCommand: null, installCommand: null, outputDirectory: null }
    });
    expect((deployment.files as { file: string }[]).map((x) => x.file).sort()).toEqual([
      'blog/index.html',
      'index.html'
    ]);
  }, 15_000);

  it('says the key is refused and when Vercel limits publishes', async () => {
    saveKey();
    const bad = fake((c) => (c.route.startsWith('/v9/') ? [401, {}] : undefined));
    expect(
      (await handleVercel(request('POST', { step: 'prepare', project: 'portfolio' }), bad.doFetch).then(answer)).body
        .error
    ).toBe('badKey');
    const busy = fake((c) => (c.route === '/v11/projects' ? [429, {}] : undefined));
    expect(
      (await handleVercel(request('POST', { step: 'prepare', project: 'portfolio' }), busy.doFetch).then(answer)).body
        .error
    ).toBe('limit');
  });

  it('refuses a bad name and a publish with no key', async () => {
    const f = fake();
    expect(
      (await handleVercel(request('POST', { step: 'prepare', project: 'portfolio' }), f.doFetch).then(answer)).body
        .error
    ).toBe('noKey');
    saveKey();
    expect(
      (await handleVercel(request('POST', { step: 'prepare', project: 'Bad Name' }), f.doFetch).then(answer)).body.error
    ).toBe('badName');
    expect(f.calls).toHaveLength(0);
  });
});
