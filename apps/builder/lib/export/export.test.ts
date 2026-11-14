import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { strFromU8, unzipSync } from 'fflate';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page } from '@portfolioforge/engine';
import { serializeConfig, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { setProfile } from '../history';
import { repoRoot } from '../settings';
import type { Build } from './build';
import { brokenLinks } from './check-build';
import { checkFolder, MARKER, type Places } from './folder';
import { handleExport } from './handler';
import { safePath, writeExport } from './write';

const KEY = 'sk-test-export-0123456789WXYZ';
const URL_SUB = 'https://hassaan.github.io/folio';
let scratch = '';
let site = '';
let out = '';
let places: Places;

const picture = (hex: string) => ({
  path: `uploads/${hex}.png`,
  width: 10,
  height: 10,
  alt: 'Hassaan',
  decorative: false,
  bytes: 4
});
/** The demo with an uploaded photo, favicon and share image, at a site address. */
const withPictures = (url?: string): PortfolioConfig => {
  const c = setProfile(
    { ...demoConfig, assets: { a: picture('aaaaaaaaaaaaaaaa'), b: picture('bbbbbbbbbbbbbbbb') } },
    {
      avatar: { asset: 'a' }
    }
  );
  return { ...c, site: { ...c.site, url, favicon: { asset: 'b' }, ogImage: { asset: 'b' } } };
};

const save = (config: PortfolioConfig) =>
  writeFileSync(path.join(site, 'portfolio.config.json'), serializeConfig(config));

/**
 * A stand-in for `next build`: the real page markup for the base path it is given, the head links the site's
 * layout writes, and the files a build has. `ignoreBase` makes a build that forgot the base path.
 */
const fakeBuild =
  (config: PortfolioConfig, seen: string[] = [], ignoreBase = false): Build =>
  async (basePath) => {
    seen.push(basePath);
    const base = ignoreBase ? '' : basePath;
    const url = config.site.url ?? '';
    const body = renderToStaticMarkup(createElement(Page, { config, registry, basePath: base }));
    const head =
      `<link rel="icon" href="${base}/uploads/bbbbbbbbbbbbbbbb.png"/><link rel="manifest" href="${base}/site.webmanifest"/>` +
      `<script src="${base}/_next/static/chunks/main.js"></script>` +
      (url ? `<meta property="og:image" content="${url}/uploads/bbbbbbbbbbbbbbbb.png"/>` : '');
    const enc = (s: string) => new TextEncoder().encode(s);
    return {
      ok: true,
      files: {
        'index.html': enc(`<!DOCTYPE html><html><head>${head}</head><body>${body}</body></html>`),
        '404.html': enc('<h1>Not found</h1>'),
        'robots.txt': enc('User-Agent: *\nAllow: /\n'),
        'site.webmanifest': enc('{}'),
        ...(url && { 'sitemap.xml': enc('<urlset/>') }),
        '_next/static/chunks/main.js': enc(''),
        'uploads/aaaaaaaaaaaaaaaa.png': new Uint8Array([137, 80, 78, 71]),
        'uploads/bbbbbbbbbbbbbbbb.png': new Uint8Array([137, 80, 78, 71])
      }
    };
  };

const request = (method: string, body?: unknown) =>
  new Request('http://localhost:4342/api/export', {
    method,
    headers: { host: 'localhost:4342', origin: 'http://localhost:4342' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
const post = async (what: string, build: Build) => {
  const res = await handleExport(request('POST', { what }), build, places);
  return { status: res.status, res };
};
const errorOf = async (r: { res: Response }) => ((await r.res.json()) as { error?: string }).error ?? '';

/** Every file in a folder, with `/`. */
const tree = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
    .sort();

beforeEach(() => {
  scratch = mkdtempSync(path.join(tmpdir(), 'pf-export-test-'));
  site = path.join(scratch, 'site');
  out = path.join(scratch, 'out');
  mkdirSync(site);
  // A key and a folder in the settings: neither may reach an exported file.
  writeFileSync(
    path.join(scratch, 'settings.json'),
    JSON.stringify({
      provider: 'anthropic',
      providers: { anthropic: { key: KEY } },
      exportDir: path.join(scratch, 'unused')
    })
  );
  vi.stubEnv('PF_SITE_DIR', site);
  vi.stubEnv('PF_SETTINGS_FILE', path.join(scratch, 'settings.json'));
  vi.stubEnv('PF_EXPORT_DIR', out);
  places = {
    platform: process.platform,
    home: path.join(scratch, 'home'),
    repo: path.join(scratch, 'repo'),
    env: process.env
  };
  mkdirSync(places.home);
  mkdirSync(places.repo);
  save(withPictures(URL_SUB));
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(scratch, { recursive: true, force: true });
});

describe('the export folder', () => {
  const refused = async (dir: string, p: Partial<Places> = {}) => {
    const r = await checkFolder(dir, { ...places, ...p });
    return r.ok ? '' : r.message;
  };

  it('is accepted when new, empty, or holding an earlier export', async () => {
    expect(await checkFolder(out, places)).toEqual({ ok: true, dir: out });
    mkdirSync(out);
    expect((await checkFolder(out, places)).ok).toBe(true);
    writeFileSync(path.join(out, MARKER), '{}');
    writeFileSync(path.join(out, 'index.html'), '');
    expect((await checkFolder(out, places)).ok).toBe(true);
  });

  it('refuses a folder that is not empty and has no marker, and a file', async () => {
    mkdirSync(out);
    writeFileSync(path.join(out, 'notes.txt'), 'mine');
    expect(await refused(out)).toMatch(/not empty/);
    expect(await refused(path.join(out, 'notes.txt'))).toMatch(/not a folder/);
  });

  it('refuses the repo, a folder in it other than export/, and any folder that holds the repo or home', async () => {
    const { repo, home } = places;
    expect(await refused(repo)).toMatch(/repo/);
    expect(await refused(path.join(repo, 'apps'))).toMatch(/inside the PortfolioForge repo/);
    expect(await refused(path.join(repo, 'packages', 'x'))).toMatch(/inside the PortfolioForge repo/);
    expect(await refused(path.join(repo, 'apps', '..', 'export-not'))).toMatch(/inside/);
    expect(await refused(path.join(repo, 'export'))).toBe('');
    expect(await refused(path.join(repo, 'export', 'site'))).toBe('');
    expect(await refused(home)).toMatch(/home folder/);
    expect(await refused(scratch)).toMatch(/home folder|repo/);
    expect(await refused(path.parse(scratch).root)).toMatch(/root/);
    expect(await refused('export')).toMatch(/full path/);
  });

  it('compares letter case as the system does', async () => {
    if (process.platform !== 'win32') return;
    expect(await refused(places.repo.toUpperCase())).toMatch(/repo/);
    expect(await refused(path.join(places.repo.toUpperCase(), 'APPS'))).toMatch(/inside/);
  });

  it('refuses system folders and device paths', async () => {
    if (process.platform === 'win32') {
      const env = { ...process.env, SystemRoot: path.join(scratch, 'Windows') };
      mkdirSync(env.SystemRoot);
      expect(await refused(path.join(env.SystemRoot, 'Temp', 'site'), { env })).toMatch(/system folder/);
      expect(await refused('\\\\.\\C:\\x')).toMatch(/device path/);
      expect(await refused('\\\\?\\C:\\x')).toMatch(/device path/);
    } else {
      expect(await refused('/etc/site', { platform: 'linux' })).toMatch(/system folder/);
      expect(await refused('/usr/local/site', { platform: 'linux' })).toMatch(/system folder/);
    }
  });

  it('refuses a link or junction that leads into the repo', async () => {
    const link = path.join(scratch, 'link');
    symlinkSync(places.repo, link, 'junction');
    expect(await refused(link)).toMatch(/repo/);
    expect(await refused(path.join(link, 'apps'))).toMatch(/inside/);
  });
});

describe('POST /api/export', () => {
  it('writes a ready repo: the build, every SEO file, DEPLOY.md, the Pages workflow and the marker', async () => {
    const r = await post('site', fakeBuild(withPictures(URL_SUB)));
    expect(r.status).toBe(200);
    const files = tree(out);
    for (const f of [
      'index.html',
      'robots.txt',
      'sitemap.xml',
      'site.webmanifest',
      'DEPLOY.md',
      'README.md',
      '.gitignore',
      '.nojekyll',
      '.github/workflows/pages.yml',
      MARKER,
      'uploads/aaaaaaaaaaaaaaaa.png'
    ])
      expect(files).toContain(f);
    const listed = (JSON.parse(readFileSync(path.join(out, MARKER), 'utf8')) as { files: string[] }).files;
    expect([...listed, MARKER].sort()).toEqual(files);
  });

  it('builds a sub-path site for the path of site.url, and its pictures, icon and share image load under it', async () => {
    const seen: string[] = [];
    const config = withPictures(URL_SUB);
    expect((await post('site', fakeBuild(config, seen))).status).toBe(200);
    expect(seen).toEqual(['/folio']);
    const html = readFileSync(path.join(out, 'index.html'), 'utf8');
    expect(html).toContain('src="/folio/uploads/aaaaaaaaaaaaaaaa.png"');
    expect(html).toContain('href="/folio/uploads/bbbbbbbbbbbbbbbb.png"');
    expect(html).toContain(`content="${URL_SUB}/uploads/bbbbbbbbbbbbbbbb.png"`);
    expect(brokenLinks(html, new Set(tree(out)), config)).toEqual([]);
  });

  it('refuses a build whose pictures miss the sub-path', async () => {
    const r = await post('site', fakeBuild(withPictures(URL_SUB), [], true));
    expect(r.status).toBe(500);
    expect(await errorOf(r)).toMatch(/links to files the build does not have: \/uploads\//);
    expect(existsSync(out)).toBe(false);
  });

  it('a root site gets no base path', async () => {
    save(withPictures('https://example.com'));
    const seen: string[] = [];
    const r = await post('site', fakeBuild(withPictures('https://example.com'), seen));
    expect(await errorOf(r)).toBe('');
    expect(seen).toEqual(['']);
  });

  it('refuses a build without an SEO file', async () => {
    const config = withPictures(URL_SUB);
    const build: Build = async (b, s) => {
      const r = await fakeBuild(config)(b, s);
      if (r.ok) delete r.files['sitemap.xml'];
      return r;
    };
    const r = await post('site', build);
    expect(await errorOf(r)).toMatch(/no sitemap\.xml/);
  });

  it('refuses a folder that is not empty and has no marker, before it builds', async () => {
    mkdirSync(out);
    writeFileSync(path.join(out, 'notes.txt'), 'mine');
    const seen: string[] = [];
    const r = await post('site', fakeBuild(withPictures(URL_SUB), seen));
    expect(r.status).toBe(409);
    expect(await errorOf(r)).toMatch(/not empty/);
    expect(seen).toEqual([]);
    expect(readdirSync(out)).toEqual(['notes.txt']);
  });

  it('refuses the repo itself and a system folder named in the settings', async () => {
    vi.stubEnv('PF_EXPORT_DIR', places.repo);
    expect(await errorOf(await post('site', fakeBuild(withPictures(URL_SUB))))).toMatch(/repo/);
    const sys = process.platform === 'win32' ? (process.env.SystemRoot ?? 'C:\\Windows') : '/etc';
    vi.stubEnv('PF_EXPORT_DIR', path.join(sys, 'pf-export'));
    expect(await errorOf(await post('site', fakeBuild(withPictures(URL_SUB))))).toMatch(/system folder/);
  });

  it('a second export keeps .git and files it did not write, and deletes only its own stale files', async () => {
    const config = withPictures(URL_SUB);
    expect((await post('site', fakeBuild(config))).status).toBe(200);
    mkdirSync(path.join(out, '.git', 'objects'), { recursive: true });
    writeFileSync(path.join(out, '.git', 'HEAD'), 'ref: refs/heads/main\n');
    writeFileSync(path.join(out, '.git', 'objects', 'ab'), 'x');
    writeFileSync(path.join(out, 'CNAME'), 'example.com\n');
    // The marker is data on disk: a tampered one must not reach .git or leave the folder.
    const marker = JSON.parse(readFileSync(path.join(out, MARKER), 'utf8')) as { files: string[] };
    marker.files.push('.git/HEAD', '.GIT/objects/ab', '../outside.txt', 'old/page.html');
    writeFileSync(path.join(out, MARKER), JSON.stringify(marker));
    writeFileSync(path.join(scratch, 'outside.txt'), 'keep');
    mkdirSync(path.join(out, 'old'));
    writeFileSync(path.join(out, 'old', 'page.html'), 'stale');

    expect((await post('site', fakeBuild(config))).status).toBe(200);
    expect(readFileSync(path.join(out, '.git', 'HEAD'), 'utf8')).toBe('ref: refs/heads/main\n');
    expect(existsSync(path.join(out, '.git', 'objects', 'ab'))).toBe(true);
    expect(existsSync(path.join(out, 'CNAME'))).toBe(true);
    expect(existsSync(path.join(scratch, 'outside.txt'))).toBe(true);
    expect(existsSync(path.join(out, 'old'))).toBe(false);
    expect(existsSync(path.join(out, 'index.html'))).toBe(true);
  });

  it('refuses to write through a link inside the folder', async () => {
    expect((await post('site', fakeBuild(withPictures(URL_SUB)))).status).toBe(200);
    rmSync(path.join(out, 'uploads'), { recursive: true });
    const elsewhere = path.join(scratch, 'elsewhere');
    mkdirSync(elsewhere);
    symlinkSync(elsewhere, path.join(out, 'uploads'), 'junction');
    const r = await post('site', fakeBuild(withPictures(URL_SUB)));
    expect(await errorOf(r)).toMatch(/link at uploads/);
    expect(readdirSync(elsewhere)).toEqual([]);
  });

  it('GitHub README goes into github-profile/ and a site export afterwards keeps it', async () => {
    const r = await post('readme', fakeBuild(withPictures(URL_SUB)));
    expect(r.status).toBe(200);
    expect(existsSync(path.join(out, 'github-profile', 'README.md'))).toBe(true);
    expect((await post('site', fakeBuild(withPictures(URL_SUB)))).status).toBe(200);
    expect(existsSync(path.join(out, 'github-profile', 'README.md'))).toBe(true);
    expect(readFileSync(path.join(out, '.gitignore'), 'utf8')).toContain('github-profile/');
  });

  it('Download zip gives the same files as the folder', async () => {
    const config = withPictures(URL_SUB);
    const zip = await post('zip', fakeBuild(config));
    expect(zip.res.headers.get('content-type')).toBe('application/zip');
    const entries = unzipSync(new Uint8Array(await zip.res.arrayBuffer()));
    expect(existsSync(out)).toBe(false);
    await post('site', fakeBuild(config));
    expect(Object.keys(entries).sort()).toEqual(tree(out));
    for (const name of tree(out)) expect([...entries[name]!]).toEqual([...readFileSync(path.join(out, name))]);
  });

  it('no key or setting reaches the export or a reply', async () => {
    const replies = [await (await handleExport(request('GET'), fakeBuild(withPictures(URL_SUB)), places)).text()];
    const site1 = await post('site', fakeBuild(withPictures(URL_SUB)));
    replies.push(await site1.res.text());
    await post('readme', fakeBuild(withPictures(URL_SUB)));
    const zip = await post('zip', fakeBuild(withPictures(URL_SUB)));
    const zipped = Object.values(unzipSync(new Uint8Array(await zip.res.arrayBuffer()))).map((b) => strFromU8(b));
    const written = tree(out).map((f) => readFileSync(path.join(out, f), 'utf8'));
    for (const text of [...replies, ...zipped, ...written]) {
      expect(text).not.toContain(KEY);
      expect(text).not.toContain(KEY.slice(-4));
      expect(text).not.toContain('unused');
      expect(text).not.toContain('settings.json');
    }
  });

  it('the real build is refused while PF_SITE_DIR is set', async () => {
    const r = await handleExport(request('POST', { what: 'site' }), undefined, places);
    expect(r.status).toBe(500);
    expect(await errorOf({ res: r })).toMatch(/PF_SITE_DIR/);
  });

  it('refuses a request that does not say what to export, and uses the folder in the settings only', async () => {
    expect((await post('everything', fakeBuild(withPictures(URL_SUB)))).status).toBe(400);
    const res = await handleExport(request('POST', { what: 'readme', dir: scratch }), undefined, places);
    expect(res.status).toBe(200);
    expect(((await res.json()) as { dir: string }).dir).toBe(path.join(out, 'github-profile'));
  });

  it('GET says why the folder is refused', async () => {
    vi.stubEnv('PF_EXPORT_DIR', places.repo);
    const body = (await (await handleExport(request('GET'), undefined, places)).json()) as {
      dir: string;
      problem?: string;
    };
    expect(body.dir).toBe(places.repo);
    expect(body.problem).toMatch(/repo/);
  });
});

describe('safePath', () => {
  it('allows build paths and refuses .git, links out and Windows tricks', () => {
    for (const ok of ['index.html', '_next/static/a.js', '.github/workflows/pages.yml', '.nojekyll'])
      expect(safePath(ok)).toBe(true);
    for (const bad of [
      '',
      '/x',
      '../x',
      'a/../b',
      'a\\b',
      'C:/x',
      '.git/HEAD',
      '.GIT/x',
      'a/.git/x',
      '.git./x',
      'GIT~1/x',
      'x ',
      MARKER
    ])
      expect(safePath(bad)).toBe(false);
  });
});

describe('writeExport for the GitHub README', () => {
  it('keeps cards/ and, on a re-export, removes only the cards it no longer writes', async () => {
    const card = (n: string) => `<svg><title>${n}</title></svg>`;
    await writeExport(
      out,
      {
        'github-profile/README.md': '# Hassaan',
        'github-profile/cards/header.svg': card('header'),
        'github-profile/cards/skills.svg': card('skills')
      },
      'readme'
    );
    writeFileSync(path.join(out, 'github-profile', 'cards', 'mine.svg'), card('mine'));
    await writeExport(
      out,
      { 'github-profile/README.md': '# Hassaan', 'github-profile/cards/header.svg': card('header') },
      'readme'
    );
    expect(tree(out)).toEqual([
      MARKER,
      'github-profile/README.md',
      'github-profile/cards/header.svg',
      'github-profile/cards/mine.svg'
    ]);
  });

  it('may not write outside github-profile/', async () => {
    await expect(writeExport(out, { 'index.html': '' }, 'readme')).rejects.toThrow(/may not write/);
  });
});

it('a preconnect to the root is not a missing file', () => {
  const config = withPictures(URL_SUB);
  const html = '<link rel="preconnect" href="/" crossorigin=""/><img src="/folio/uploads/a.png"/>';
  expect(brokenLinks(html, new Set(['uploads/a.png']), config)).toEqual([]);
  expect(brokenLinks('<a href="/">x</a>', new Set(['index.html']), config)).toEqual(['/']);
});

it('the repo root this test runs in is refused as an export folder', async () => {
  const r = await checkFolder(repoRoot());
  expect(r.ok).toBe(false);
});
