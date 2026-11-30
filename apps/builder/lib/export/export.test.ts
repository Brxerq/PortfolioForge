import {
  existsSync,
  linkSync,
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
import { Page, SCENE_DATA, sceneFile } from '@portfolioforge/engine';
import { serializeConfig, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { setProfile } from '../history';
import { repoRoot } from '../settings';
import { readTree, realBuild, type Build } from './build';
import { brokenLinks } from './check-build';
import * as route from '../../app/api/export/route';
import { checkFolder, mainCheckout, MARKER, type Places } from './folder';
import { handleExport } from './handler';
import { markerText, safePath, sha256, writeExport } from './write';

// Files a test makes unreadable (EBUSY), as one another program holds open on Windows.
const { unreadable } = vi.hoisted(() => ({ unreadable: new Set<string>() }));
vi.mock('node:fs/promises', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs/promises')>();
  const readFile = ((file: unknown, ...rest: unknown[]) =>
    typeof file === 'string' && unreadable.has(file)
      ? Promise.reject(Object.assign(new Error('EBUSY: resource busy'), { code: 'EBUSY' }))
      : (fs.readFile as (...a: unknown[]) => Promise<unknown>)(file, ...rest)) as typeof fs.readFile;
  return { ...fs, default: { ...fs, readFile }, readFile };
});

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
    const body = (language?: string) =>
      renderToStaticMarkup(createElement(Page, { config, registry, basePath: base, language }));
    const head =
      `<link rel="icon" href="${base}/uploads/bbbbbbbbbbbbbbbb.png"/><link rel="manifest" href="${base}/site.webmanifest"/>` +
      `<script src="${base}/_next/static/chunks/main.js"></script>` +
      (url ? `<meta property="og:image" content="${url}/uploads/bbbbbbbbbbbbbbbb.png"/>` : '');
    const enc = (s: string) => new TextEncoder().encode(s);
    return {
      ok: true,
      files: {
        'index.html': enc(`<!DOCTYPE html><html><head>${head}</head><body>${body()}</body></html>`),
        // One page per language, as the site's [[...lang]] route writes them.
        ...Object.fromEntries(
          (config.translations ?? []).map((t) => [
            `${t.language}/index.html`,
            enc(`<!DOCTYPE html><html lang="${t.language}"><head>${head}</head><body>${body(t.language)}</body></html>`)
          ])
        ),
        '404.html': enc('<h1>Not found</h1>'),
        'robots.txt': enc('User-Agent: *\nAllow: /\n'),
        'site.webmanifest': enc('{}'),
        ...(url && { 'sitemap.xml': enc('<urlset/>') }),
        '_next/static/chunks/main.js': enc(''),
        'uploads/aaaaaaaaaaaaaaaa.png': new Uint8Array([137, 80, 78, 71]),
        'uploads/bbbbbbbbbbbbbbbb.png': new Uint8Array([137, 80, 78, 71]),
        // The scene files the page links, as the site's scenes/[file] route writes them.
        ...Object.fromEntries(
          [...new Set(JSON.stringify(config).match(/builtin:[a-z0-9-]+/g) ?? [])]
            .map((ref) => ref.slice('builtin:'.length))
            .filter((id) => SCENE_DATA[id])
            .map((id) => [sceneFile(id), new Uint8Array([82, 73, 70, 70])])
        )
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
    home: path.join(scratch, 'users', 'me'),
    repo: path.join(scratch, 'repo'),
    env: process.env
  };
  mkdirSync(places.home, { recursive: true });
  mkdirSync(places.repo);
  save(withPictures(URL_SUB));
});
afterEach(() => {
  unreadable.clear();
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
    writeFileSync(path.join(out, MARKER), markerText({}));
    writeFileSync(path.join(out, 'index.html'), '');
    expect((await checkFolder(out, places)).ok).toBe(true);
  });

  it('refuses a marker that is not one an export wrote: wrong shape, or over 1 MB', async () => {
    mkdirSync(out);
    writeFileSync(path.join(out, 'index.html'), '');
    for (const bad of ['{}', '{"portfolioforge":1,"files":["index.html"]}', 'not json']) {
      writeFileSync(path.join(out, MARKER), bad);
      expect(await refused(out)).toMatch(/not empty/);
    }
    writeFileSync(path.join(out, MARKER), markerText({}).replace('{', `{"pad":"${'x'.repeat(1_100_000)}",`));
    expect(await refused(out)).toMatch(/not empty/);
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
    expect(await refused(path.join(home, 'site'))).toBe('');
    expect(await refused(path.join(scratch, 'users', 'Public', 'site'))).toMatch(/beside your home/);
    expect(await refused(path.join(scratch, 'users', 'other', 'site'))).toMatch(/beside your home/);
    expect(await refused(path.join(scratch, 'x', '.git', 'site'))).toMatch(/\.git folder/);
    expect(await refused(path.join(scratch, 'x', '.GIT'))).toMatch(/\.git folder/);
    expect(await refused(scratch)).toMatch(/home folder|repo/);
    expect(await refused(path.parse(scratch).root)).toMatch(/root/);
    expect(await refused('export')).toMatch(/full path/);
  });

  it('on Windows, refuses a folder name that ends in a dot or a space, which Windows cannot open later', async () => {
    for (const dir of [
      path.join(scratch, 'x', 'three.'),
      path.join(scratch, 'x', '.git.', 'y'),
      path.join(scratch, 'x', 'a ', 'y')
    ]) {
      expect(await refused(dir, { platform: 'win32' })).toMatch(/ends in a dot or a space/);
      expect(await refused(dir, { platform: 'linux' })).not.toMatch(/ends in a dot or a space/);
    }
    expect(existsSync(path.join(scratch, 'x'))).toBe(false);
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
      // Shares, admin shares and long UNC paths, even when they lead back to this computer.
      for (const unc of [
        '\\\\localhost\\c$\\Windows\\x',
        '\\\\localhost\\d$\\Github\\x',
        '\\\\127.0.0.1\\c$\\x',
        '//localhost/c$/x',
        '\\\\?\\UNC\\localhost\\c$\\x',
        '\\\\server\\share\\site'
      ])
        expect(await refused(unc)).toMatch(/network path/);
    } else {
      expect(await refused('/etc/site', { platform: 'linux' })).toMatch(/system folder/);
      expect(await refused('/usr/local/site', { platform: 'linux' })).toMatch(/system folder/);
    }
  });

  it('a folder named `..x` is inside its parent, not beside it', async () => {
    expect(await refused(path.join(places.repo, '..x'))).toMatch(/inside the PortfolioForge repo/);
    expect(await refused(path.join(scratch, 'users', '..x', 'site'))).toMatch(/beside your home/);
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
    const listed = (JSON.parse(readFileSync(path.join(out, MARKER), 'utf8')) as { files: Record<string, string> })
      .files;
    expect([...Object.keys(listed), MARKER].sort()).toEqual(files);
    expect(listed['index.html']).toBe(sha256(readFileSync(path.join(out, 'index.html'))));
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

  it('writes a folder per language, whose page loads under the sub-path too', async () => {
    const config = {
      ...withPictures(URL_SUB),
      translations: [{ language: 'ar', texts: { 'Full-stack developer': 'مطور' } }]
    };
    save(config);
    expect(await errorOf(await post('site', fakeBuild(config)))).toBe('');
    const files = tree(out);
    expect(files).toContain('ar/index.html');
    const listed = (JSON.parse(readFileSync(path.join(out, MARKER), 'utf8')) as { files: Record<string, string> })
      .files;
    expect(Object.keys(listed)).toContain('ar/index.html');
    const html = readFileSync(path.join(out, 'ar', 'index.html'), 'utf8');
    expect(html).toContain('مطور');
    expect(html).toContain('href="/folio/ar/"');
    expect(brokenLinks(html, new Set(files), config)).toEqual([]);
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
    const marker = JSON.parse(readFileSync(path.join(out, MARKER), 'utf8')) as { files: Record<string, string> };
    Object.assign(marker.files, {
      '.git/HEAD': sha256('ref: refs/heads/main\n'),
      '.GIT/objects/ab': sha256('x'),
      '../outside.txt': sha256('keep'),
      'old/page.html': sha256('stale'),
      // Listed, but the person changed it since: kept.
      'notes.md': sha256('as exported')
    });
    writeFileSync(path.join(out, MARKER), JSON.stringify(marker));
    writeFileSync(path.join(scratch, 'outside.txt'), 'keep');
    mkdirSync(path.join(out, 'old'));
    writeFileSync(path.join(out, 'old', 'page.html'), 'stale');
    writeFileSync(path.join(out, 'notes.md'), 'my notes');

    const second = await post('site', fakeBuild(config));
    expect(second.status).toBe(200);
    expect(((await second.res.json()) as { kept: string[] }).kept).toEqual(['notes.md']);
    expect(readFileSync(path.join(out, 'notes.md'), 'utf8')).toBe('my notes');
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

  it('refuses a zip over the size cap and points to the folder export', async () => {
    const seen: (number | undefined)[] = [];
    const build: Build = async (b, s, max) => {
      seen.push(max);
      return fakeBuild(withPictures(URL_SUB))(b, s);
    };
    const res = await handleExport(request('POST', { what: 'zip' }), build, places, 100);
    expect(res.status).toBe(413);
    expect(await errorOf({ res })).toMatch(/too big for a zip\. Use Export to a folder/);
    expect(seen).toEqual([100]);
    const dir = mkdtempSync(path.join(tmpdir(), 'pf-tree-'));
    writeFileSync(path.join(dir, 'a.bin'), new Uint8Array(200));
    expect(await readTree(dir, 100)).toBeNull();
    expect(Object.keys((await readTree(dir, 200))!)).toEqual(['a.bin']);
    rmSync(dir, { recursive: true, force: true });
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

  it('GET says when PF_EXPORT_DIR chose the folder, and nothing more about it', async () => {
    const read = async () =>
      (await (await handleExport(request('GET'), undefined, places)).json()) as Record<string, unknown>;
    expect(await read()).toMatchObject({ dir: out, fromEnv: true });
    vi.stubEnv('PF_EXPORT_DIR', '');
    expect(await read()).toMatchObject({ dir: path.join(scratch, 'unused'), fromEnv: false });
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
      'readme',
      places
    );
    writeFileSync(path.join(out, 'github-profile', 'cards', 'mine.svg'), card('mine'));
    await writeExport(
      out,
      { 'github-profile/README.md': '# Hassaan', 'github-profile/cards/header.svg': card('header') },
      'readme',
      places
    );
    expect(tree(out)).toEqual([
      MARKER,
      'github-profile/README.md',
      'github-profile/cards/header.svg',
      'github-profile/cards/mine.svg'
    ]);
  });

  it('removes the temp files a stopped export left, and only those', async () => {
    const files = { 'github-profile/README.md': '# Hassaan', 'github-profile/cards/header.svg': '<svg/>' };
    await writeExport(out, files, 'readme', places);
    const gp = path.join(out, 'github-profile');
    const left = ['README.md.0123abcd.tmp', 'cards/header.svg.89abcdef.tmp', `../${MARKER}.0a1b2c3d.tmp`];
    const mine = ['notes.md.0123abcd.tmp', 'README.md.0123abc.tmp', 'README.md.0123abcd.tmp.bak', 'README.md.tmp'];
    for (const f of [...left, ...mine]) writeFileSync(path.join(gp, f), 'x');
    mkdirSync(path.join(gp, 'cards', 'header.svg.fedcba98.tmp'));
    const elsewhere = path.join(places.home, 'elsewhere');
    mkdirSync(elsewhere);
    writeFileSync(path.join(elsewhere, 'keep.txt'), 'keep');
    symlinkSync(elsewhere, path.join(gp, 'README.md.bbbbbbbb.tmp'), 'junction');
    await writeExport(out, files, 'readme', places);
    expect(existsSync(path.join(gp, 'README.md.bbbbbbbb.tmp'))).toBe(true);
    expect(readFileSync(path.join(elsewhere, 'keep.txt'), 'utf8')).toBe('keep');
    for (const f of left) expect(existsSync(path.join(gp, f))).toBe(false);
    for (const f of mine) expect(existsSync(path.join(gp, f))).toBe(true);
    expect(existsSync(path.join(gp, 'cards', 'header.svg.fedcba98.tmp'))).toBe(true);
  });

  it('may not write outside github-profile/', async () => {
    await expect(writeExport(out, { 'index.html': '' }, 'readme', places)).rejects.toThrow(/may not write/);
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

describe('the repo the builder runs from', () => {
  /** A main checkout with a pnpm workspace, and a git worktree of it under `.claude/worktrees/w`. */
  function worktree() {
    const main = path.join(scratch, 'main');
    const gitdir = path.join(main, '.git', 'worktrees', 'w');
    const tree = path.join(main, '.claude', 'worktrees', 'w');
    mkdirSync(gitdir, { recursive: true });
    mkdirSync(tree, { recursive: true });
    writeFileSync(path.join(gitdir, 'commondir'), '../..\n');
    writeFileSync(path.join(tree, '.git'), `gitdir: ${gitdir.split(path.sep).join('/')}\n`);
    writeFileSync(path.join(main, 'pnpm-workspace.yaml'), 'packages: []\n');
    writeFileSync(path.join(tree, 'pnpm-workspace.yaml'), 'packages: []\n');
    return { main, tree };
  }

  it('finds the main checkout of a worktree from the files git writes', async () => {
    const { main, tree } = worktree();
    expect(await mainCheckout(tree)).toBe(main);
    expect(await mainCheckout(main)).toBe(main);
  });

  it('refuses the main checkout and anything in it, and allows only the worktree export/', async () => {
    const { main, tree } = worktree();
    const p = { ...places, repo: tree };
    const refusedIn = async (dir: string) => {
      const r = await checkFolder(dir, p);
      return r.ok ? '' : r.message;
    };
    expect(await refusedIn(path.join(main, 'apps', 'x'))).toMatch(/inside the PortfolioForge repo/);
    expect(await refusedIn(main)).toMatch(/repo, or holds it/);
    expect(await refusedIn(path.join(main, '.git', 'x'))).toMatch(/\.git folder/);
    expect(await refusedIn(path.join(main, 'export'))).toMatch(/inside the PortfolioForge repo/);
    expect(await refusedIn(path.join(tree, 'apps'))).toMatch(/inside the PortfolioForge repo/);
    expect(await refusedIn(path.join(tree, 'export'))).toBe('');
    expect(await refusedIn(path.join(tree, 'export', 'site'))).toBe('');
  });

  it('refuses any folder in or under a pnpm workspace', async () => {
    const other = path.join(scratch, 'other-project');
    mkdirSync(path.join(other, 'apps'), { recursive: true });
    writeFileSync(path.join(other, 'pnpm-workspace.yaml'), 'packages: []\n');
    expect((await checkFolder(path.join(other, 'apps', 'x'), places)).ok).toBe(false);
    expect((await checkFolder(other, places)).ok).toBe(false);
  });

  it('refuses a folder inside another git repo, but not one that holds its own .git (Publish)', async () => {
    const other = path.join(scratch, 'other-repo');
    mkdirSync(path.join(other, '.git'), { recursive: true });
    const r = await checkFolder(path.join(other, 'site'), places);
    expect(r.ok ? '' : r.message).toMatch(/inside a git repo/);
    const own = path.join(scratch, 'published');
    mkdirSync(path.join(own, '.git'), { recursive: true });
    writeFileSync(path.join(own, MARKER), markerText({}));
    expect((await checkFolder(own, places)).ok).toBe(true);
  });
});

describe('links, hard links and a folder that changes during the build', () => {
  it('refuses an export folder that is itself a junction into the repo', async () => {
    symlinkSync(places.repo, out, 'junction');
    const r = await post('site', fakeBuild(withPictures(URL_SUB)));
    expect(await errorOf(r)).toMatch(/repo/);
    expect(readdirSync(places.repo)).toEqual([]);
  });

  it('refuses when the folder gains a file during the build, and writes nothing', async () => {
    const config = withPictures(URL_SUB);
    const build: Build = async (b, s) => {
      mkdirSync(out, { recursive: true });
      writeFileSync(path.join(out, 'mine.txt'), 'mine');
      return fakeBuild(config)(b, s);
    };
    const r = await post('site', build);
    expect(await errorOf(r)).toMatch(/The export folder changed: .*not empty/);
    expect(readdirSync(out)).toEqual(['mine.txt']);
  });

  it('refuses when the folder becomes a junction during the build, and writes nothing there', async () => {
    const config = withPictures(URL_SUB);
    const elsewhere = path.join(places.home, 'elsewhere');
    mkdirSync(elsewhere);
    const build: Build = async (b, s) => {
      symlinkSync(elsewhere, out, 'junction');
      return fakeBuild(config)(b, s);
    };
    const r = await post('site', build);
    expect(await errorOf(r)).toMatch(/changed while the site was built/);
    expect(readdirSync(elsewhere)).toEqual([]);
  });

  it('does not write through a hard link: the linked file keeps its content', async () => {
    expect((await post('site', fakeBuild(withPictures(URL_SUB)))).status).toBe(200);
    const outside = path.join(scratch, 'outside.md');
    const readme = path.join(out, 'README.md');
    writeFileSync(outside, readFileSync(readme));
    rmSync(readme);
    linkSync(outside, readme);
    const before = readFileSync(outside, 'utf8');
    const changed = withPictures(URL_SUB);
    const next = { ...changed, site: { ...changed.site, description: 'Portfolio of Hassaan. Changed.' } };
    save(next);
    expect((await post('site', fakeBuild(next))).status).toBe(200);
    expect(readFileSync(readme, 'utf8')).toContain('Changed.');
    expect(readFileSync(outside, 'utf8')).toBe(before);
  });

  it('keeps a file the person changed instead of replacing it, and says so', async () => {
    expect((await post('site', fakeBuild(withPictures(URL_SUB)))).status).toBe(200);
    writeFileSync(path.join(out, '.gitignore'), 'my own rules\n');
    const r = await post('site', fakeBuild(withPictures(URL_SUB)));
    expect(((await r.res.json()) as { kept: string[] }).kept).toEqual(['.gitignore']);
    expect(readFileSync(path.join(out, '.gitignore'), 'utf8')).toBe('my own rules\n');
    // The next export still sees it as the person's.
    const again = await post('site', fakeBuild(withPictures(URL_SUB)));
    expect(((await again.res.json()) as { kept: string[] }).kept).toEqual(['.gitignore']);
  });

  it('replaces a file git only gave CRLF line endings, and keeps one with a real edit too', async () => {
    expect((await post('site', fakeBuild(withPictures(URL_SUB)))).status).toBe(200);
    const crlf = (p: string, edit = '') =>
      writeFileSync(path.join(out, p), (readFileSync(path.join(out, p), 'utf8') + edit).replace(/\n/g, '\r\n'));
    for (const p of ['README.md', 'DEPLOY.md', '.gitignore', 'robots.txt']) crlf(p);
    crlf('.nojekyll', 'my line\n');
    const changed = withPictures(URL_SUB);
    const next = { ...changed, site: { ...changed.site, description: 'Portfolio of Hassaan. Changed.' } };
    save(next);
    const r = await post('site', fakeBuild(next));
    expect(((await r.res.json()) as { kept: string[] }).kept).toEqual(['.nojekyll']);
    const readme = readFileSync(path.join(out, 'README.md'), 'utf8');
    expect(readme).toContain('Changed.');
    expect(readme).not.toContain('\r');
    for (const p of ['DEPLOY.md', '.gitignore', 'robots.txt'])
      expect(readFileSync(path.join(out, p), 'utf8')).not.toContain('\r');
    expect(readFileSync(path.join(out, '.nojekyll'), 'utf8')).toContain('my line\r\n');
  });

  it('keeps a file it cannot read: neither replaced nor deleted', async () => {
    expect((await post('site', fakeBuild(withPictures(URL_SUB)))).status).toBe(200);
    const readme = path.join(out, 'README.md');
    const before = readFileSync(readme, 'utf8');
    const marker = JSON.parse(readFileSync(path.join(out, MARKER), 'utf8')) as { files: Record<string, string> };
    marker.files['old.txt'] = sha256('stale');
    writeFileSync(path.join(out, MARKER), JSON.stringify(marker));
    writeFileSync(path.join(out, 'old.txt'), 'stale');
    unreadable.add(readme).add(path.join(out, 'old.txt'));
    const changed = withPictures(URL_SUB);
    const next = { ...changed, site: { ...changed.site, description: 'Portfolio of Hassaan. Changed.' } };
    save(next);
    const r = await post('site', fakeBuild(next));
    expect(((await r.res.json()) as { kept: string[] }).kept).toEqual(['README.md', 'old.txt']);
    expect(readFileSync(readme, 'utf8')).toBe(before);
    expect(readFileSync(path.join(out, 'old.txt'), 'utf8')).toBe('stale');
  });

  it('keeps a binary file whose only change is a CR before LF', async () => {
    expect((await post('site', fakeBuild(withPictures(URL_SUB)))).status).toBe(200);
    const marker = JSON.parse(readFileSync(path.join(out, MARKER), 'utf8')) as { files: Record<string, string> };
    marker.files['data.bin'] = sha256(new Uint8Array([0, 10, 1]));
    writeFileSync(path.join(out, MARKER), JSON.stringify(marker));
    writeFileSync(path.join(out, 'data.bin'), new Uint8Array([0, 13, 10, 1]));
    const r = await post('site', fakeBuild(withPictures(URL_SUB)));
    expect(((await r.res.json()) as { kept: string[] }).kept).toEqual(['data.bin']);
    expect([...readFileSync(path.join(out, 'data.bin'))]).toEqual([0, 13, 10, 1]);
  });

  it('a cloned marker cannot delete a file whose content it does not know', async () => {
    mkdirSync(out);
    writeFileSync(path.join(out, 'thesis.md'), 'years of work');
    writeFileSync(path.join(out, MARKER), markerText({ 'thesis.md': sha256('something else') }, true));
    const r = await post('site', fakeBuild(withPictures(URL_SUB)));
    expect(((await r.res.json()) as { kept: string[] }).kept).toEqual(['thesis.md']);
    expect(readFileSync(path.join(out, 'thesis.md'), 'utf8')).toBe('years of work');
  });
});

describe('one export at a time, Cancel and the build', () => {
  it('refuses a second export while one runs', async () => {
    const config = withPictures(URL_SUB);
    let started!: () => void;
    const begun = new Promise<void>((r) => (started = r));
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const slow: Build = async (b, s) => {
      started();
      await gate;
      return fakeBuild(config)(b, s);
    };
    const first = post('site', slow);
    await begun;
    const second = await post('site', fakeBuild(config));
    expect(second.status).toBe(409);
    expect(await errorOf(second)).toBe('An export is already running.');
    release();
    expect((await first).status).toBe(200);
    expect((await post('readme', fakeBuild(config))).status).toBe(200);
  });

  it('shares the one lock between copies of the module, as Next may load one per route', async () => {
    vi.resetModules();
    const a = await import('./handler');
    vi.resetModules();
    const b = await import('./handler');
    expect(a.locked).not.toBe(b.locked);
    let release = () => undefined as void;
    const first = a.locked(() => new Promise<Response>((r) => (release = () => r(new Response('ok')))));
    expect((await b.locked(async () => new Response('second'))).status).toBe(409);
    release();
    expect((await first).status).toBe(200);
  });

  it('writes nothing for a request cancelled before the write, site or README', async () => {
    for (const what of ['site', 'readme']) {
      const ctl = new AbortController();
      const req = new Request('http://localhost:4342/api/export', {
        method: 'POST',
        headers: { host: 'localhost:4342', origin: 'http://localhost:4342' },
        body: JSON.stringify({ what }),
        signal: ctl.signal
      });
      ctl.abort();
      const res = await handleExport(req, fakeBuild(withPictures(URL_SUB)), places);
      expect(res.status).toBe(499);
      expect(existsSync(out)).toBe(false);
    }
  });

  it('the real build is refused when apps/site has an .env file, which it would read', async () => {
    writeFileSync(path.join(site, '.env.local'), 'NEXT_PUBLIC_X=1\n');
    const r = await realBuild('', new AbortController().signal);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.message).toMatch(/apps\/site\/\.env\.local exists/);
  });

  it('the .env check ignores letter case', async () => {
    for (const name of ['.ENV', '.Env.local']) {
      writeFileSync(path.join(site, name), 'NEXT_PUBLIC_X=1\n');
      const r = await realBuild('', new AbortController().signal);
      expect(!r.ok && r.message).toContain(`apps/site/${name} exists`);
      rmSync(path.join(site, name));
    }
  });
});

describe('the route', () => {
  it('answers only the builder page on this computer', async () => {
    const bad = (headers: Record<string, string>, method = 'POST') =>
      new Request('http://localhost:4342/api/export', {
        method,
        headers,
        body: method === 'POST' ? '{"what":"site"}' : undefined
      });
    expect((await route.GET(bad({ host: 'example.com' }, 'GET'))).status).toBe(403);
    expect((await route.POST(bad({ host: 'localhost:4342', origin: 'http://evil.example' }))).status).toBe(403);
    expect((await route.POST(bad({ host: 'localhost:4342' }))).status).toBe(403);
    expect(existsSync(out)).toBe(false);
  });
});
