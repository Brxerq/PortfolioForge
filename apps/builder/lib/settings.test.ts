import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { refuse } from './guard';
import {
  applyPatch,
  exportDir,
  handleSettings,
  providerSettings,
  publicSettings,
  readSettings,
  repoRoot,
  settingsFile,
  writeSettings
} from './settings';
import { anthropic } from './ai/providers/anthropic';
import { claude } from './ai/providers/claude';
import { openaiCompatible } from './ai/providers/openai-compatible';

const KEY = 'sk-test-0123456789abcdWXYZ';
let dir = '';
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'pf-settings-'));
  vi.stubEnv('PF_SETTINGS_FILE', path.join(dir, 'settings.json'));
  vi.stubEnv('PF_EXPORT_DIR', '');
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

const request = (method: string, body?: unknown, headers: Record<string, string> = {}) =>
  new Request('http://localhost:3200/api/settings', {
    method,
    headers: { host: 'localhost:3200', origin: 'http://localhost:3200', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
const put = async (body: unknown) => {
  const res = await handleSettings(request('PUT', body));
  return { status: res.status, text: await res.text() };
};

describe('the settings file', () => {
  it('is one file, named by PF_SETTINGS_FILE in tests and in the repo root otherwise', () => {
    expect(settingsFile()).toBe(path.join(dir, 'settings.json'));
    vi.unstubAllEnvs();
    expect(path.basename(settingsFile())).toBe('.portfolioforge.local.json');
  });

  it('no file reads as empty settings; a write is read back and leaves no side file', async () => {
    expect(await readSettings()).toEqual({ providers: {} });
    const settings = { provider: 'openai', providers: { openai: { key: KEY, model: 'model-1' } }, exportDir: 'out' };
    await writeSettings(settings);
    expect(await readSettings()).toEqual(settings);
    expect(readdirSync(dir)).toEqual(['settings.json']);
  });

  it('a broken file is an error, not empty settings', async () => {
    writeFileSync(settingsFile(), '{ not json');
    await expect(readSettings()).rejects.toThrow();
    const res = await handleSettings(request('GET'));
    expect(res.status).toBe(500);
    // A save must not replace a file that could not be read.
    expect((await put({ provider: 'openai' })).status).toBe(500);
    expect(readFileSync(settingsFile(), 'utf8')).toBe('{ not json');
  });

  it('keeps fields it does not know, so a later version can add its own', async () => {
    writeFileSync(settingsFile(), JSON.stringify({ providers: { openai: { key: KEY, extra: 1 } }, later: true }));
    await put({ provider: 'openai', model: 'model-2' });
    expect(JSON.parse(readFileSync(settingsFile(), 'utf8'))).toEqual({
      provider: 'openai',
      providers: { openai: { key: KEY, extra: 1, model: 'model-2' } },
      later: true
    });
  });
});

describe('saving', () => {
  const base = { providers: {} };
  const saved = (raw: unknown, from: Parameters<typeof applyPatch>[0] = base) => {
    const r = applyPatch(from, raw);
    if (!r.ok) throw new Error(r.message);
    return r.settings;
  };

  it('keeps each provider’s key apart, and an empty key keeps the old one', () => {
    let s = saved({ provider: 'anthropic', key: KEY });
    s = saved({ provider: 'openai', key: 'other-key-0123456789', model: 'model-1' }, s);
    s = saved({ provider: 'anthropic', key: '', model: 'model-2' }, s);
    expect(s.provider).toBe('anthropic');
    expect(s.providers).toEqual({
      anthropic: { key: KEY, model: 'model-2' },
      openai: { key: 'other-key-0123456789', model: 'model-1' }
    });
    expect(providerSettings(s, anthropic)).toEqual({ key: KEY, model: 'model-2', baseUrl: '', connected: false });
  });

  it('disconnect removes the key and only the key', () => {
    const s = saved({ disconnect: true }, saved({ provider: 'openai', key: KEY, model: 'model-1' }));
    expect(s.providers.openai).toEqual({ model: 'model-1' });
    expect(publicSettings(s).providers.find((p) => p.id === 'openai')).toMatchObject({ hasKey: false, ready: false });
  });

  it('an empty model goes back to none: no model id is in the code', () => {
    const s = saved({ model: '' }, saved({ provider: 'anthropic', model: 'model-1' }));
    expect(publicSettings(s).model).toBe('');
    expect(anthropic.defaultModel).toBeUndefined();
    const keyed = saved({ provider: 'anthropic', key: KEY, model: '' });
    expect(publicSettings(keyed).providers.find((p) => p.id === 'anthropic')).toMatchObject({
      ready: false,
      message: /Pick a model/
    });
  });

  it('takes ids with a vendor part or a tag, never a leading dash or ..', () => {
    for (const model of ['meta-llama/llama-5-70b', 'qwen3:8b', 'sonnet'])
      expect(saved({ model }).providers).toBeTruthy();
    for (const model of ['--dangerously-skip-permissions', '../../v1/files', 'a b'])
      expect(applyPatch(base, { model }).ok).toBe(false);
  });

  it('a base URL is https://, or http:// on this computer only', () => {
    const ok = (baseUrl: string) => applyPatch(base, { provider: 'openai-compatible', baseUrl }).ok;
    expect(ok('https://openrouter.ai/api/v1')).toBe(true);
    expect(ok('http://localhost:11434/v1')).toBe(true);
    expect(ok('http://127.0.0.1:1234/v1')).toBe(true);
    expect(ok('HTTP://LOCALHOST:11434/v1')).toBe(true);
    expect(ok('http://[::1]:1234/v1')).toBe(true);
    expect(ok('http://example.com/v1')).toBe(false);
    expect(ok('http://localhost.example.com/v1')).toBe(false);
    expect(ok('http://localhost@example.com/v1')).toBe(false);
    expect(ok('https://user:pass@example.com/v1')).toBe(false);
    expect(ok('ftp://example.com')).toBe(false);
  });

  it('a new host drops the saved key unless a new key comes with it; the same host keeps it', () => {
    const compatible = { provider: 'openai-compatible' };
    const first = saved({ ...compatible, baseUrl: 'https://openrouter.ai/api/v1', key: KEY });
    const sameHost = saved({ ...compatible, baseUrl: 'https://openrouter.ai/api/v2' }, first);
    expect(sameHost.providers['openai-compatible']?.key).toBe(KEY);
    const moved = saved({ ...compatible, baseUrl: 'https://api.groq.com/openai/v1' }, first);
    expect(moved.providers['openai-compatible']).toEqual({ baseUrl: 'https://api.groq.com/openai/v1' });
    expect(providerSettings(moved, openaiCompatible).key).toBe('');
    const cleared = saved({ ...compatible, baseUrl: '' }, first);
    expect(cleared.providers['openai-compatible']?.key).toBeUndefined();
    const withKey = saved(
      { ...compatible, baseUrl: 'https://api.groq.com/openai/v1', key: 'other-key-0123456789' },
      first
    );
    expect(withKey.providers['openai-compatible']?.key).toBe('other-key-0123456789');
  });

  it('Connect is for a program with a check; Disconnect removes its connection', () => {
    expect(applyPatch(base, { provider: 'anthropic', connect: true })).toMatchObject({ ok: false });
    const s = saved({ provider: 'claude', connect: true });
    expect(s.providers.claude).toEqual({ connected: true });
    expect(publicSettings(s).providers[0]).toMatchObject({ id: 'claude', canConnect: true, ready: true });
    expect(saved({ disconnect: true }, s).providers.claude).toEqual({});
  });

  it.each([
    [{ provider: 'nope' }, /Unknown provider/],
    [{ model: 'a b' }, /model/],
    [{ key: 'has a space' }, /key/],
    [{ key: 'line\nbreak' }, /key/],
    [{ provider: 'anthropic', baseUrl: 'https://example.com/v1' }, /takes no baseUrl/],
    [{ baseUrl: 'http://example.com' }, /baseUrl/],
    [{ extra: true }, /settings/],
    ['text', /settings/]
  ])('refuses %j', (raw, message) => {
    expect(applyPatch(base, raw)).toMatchObject({ ok: false, message: expect.stringMatching(message) });
  });

  it('the fake provider takes no key', () => {
    vi.stubEnv('PF_AI_FAKE', '1');
    expect(applyPatch(base, { provider: 'fake', key: KEY }).ok).toBe(false);
    expect(publicSettings(base)).toMatchObject({ provider: 'fake', model: 'fake-1' });
  });

  it('the export folder is the saved one, or `export` in the repo root, or PF_EXPORT_DIR', () => {
    expect(path.basename(exportDir(base))).toBe('export');
    expect(exportDir(saved({ exportDir: path.join(dir, 'mine') }))).toBe(path.join(dir, 'mine'));
    vi.stubEnv('PF_EXPORT_DIR', path.join(dir, 'scratch'));
    expect(exportDir(saved({ exportDir: path.join(dir, 'mine') }))).toBe(path.join(dir, 'scratch'));
  });
});

describe('/api/settings', () => {
  it('answers the builder page only', () => {
    expect(refuse(request('PUT', {}, { origin: 'https://example.com' }))?.status).toBe(403);
    expect(refuse(request('GET', undefined, { host: 'example.com' }))?.status).toBe(403);
    expect(refuse(request('PUT', {}))).toBeNull();
  });

  it('GET gives the state without keys', async () => {
    const res = await handleSettings(request('GET'));
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toMatchObject({
      provider: 'claude',
      model: '',
      baseUrl: '',
      keyLast4: '',
      providers: [
        { id: 'claude', label: 'Claude', kind: 'cli', fields: [], canConnect: true, ready: false },
        { id: 'codex', kind: 'cli', ready: false },
        { id: 'anthropic', label: 'Anthropic', kind: 'key', fields: ['key'], hasKey: false, ready: false },
        { id: 'openai', hasKey: false },
        { id: 'gemini', hasKey: false },
        { id: 'openai-compatible', fields: ['baseUrl', 'key'], presets: expect.any(Array) }
      ]
    });
  });

  it('takes a key once and never gives it back: no reply and no error holds it', async () => {
    const replies = [
      await put({ provider: 'openai', key: KEY, model: 'model-1' }),
      { status: 200, text: await (await handleSettings(request('GET'))).text() },
      await put({ provider: 'openai', model: 'bad model' }),
      await put({ provider: 'openai', key: `${KEY} with a space` }),
      await put({ provider: 'anthropic', model: 'model-2' }),
      await put({ provider: 'openai', disconnect: true })
    ];
    expect(replies.map((r) => r.status)).toEqual([200, 200, 400, 400, 200, 200]);
    for (const r of replies) expect(r.text).not.toContain(KEY);
    // Only the last 4 characters, and only of a key long enough to show a part of.
    expect(JSON.parse(replies[0]!.text)).toMatchObject({ provider: 'openai', model: 'model-1', keyLast4: 'WXYZ' });
    expect(JSON.parse(replies[4]!.text).providers[3]).toMatchObject({ id: 'openai', hasKey: true, keyLast4: 'WXYZ' });
    expect(JSON.parse(replies[5]!.text)).toMatchObject({ provider: 'openai', keyLast4: '' });
    expect(readFileSync(settingsFile(), 'utf8')).not.toContain(KEY);
    await put({ provider: 'openai', key: 'short-key' });
    expect(publicSettings(await readSettings())).toMatchObject({
      keyLast4: '',
      providers: [{}, {}, {}, { hasKey: true }, {}, {}]
    });
  });

  it('a key saved while Connect checks stays saved', async () => {
    let pass = () => undefined as void;
    const spy = vi
      .spyOn(claude, 'check')
      .mockImplementation(() => new Promise((ok) => (pass = () => ok({ ok: true }))));
    const connecting = put({ provider: 'claude', connect: true });
    await vi.waitFor(() => expect(spy).toHaveBeenCalled());
    expect((await put({ provider: 'openai', key: KEY })).status).toBe(200);
    pass();
    expect((await connecting).status).toBe(200);
    const s = await readSettings();
    expect(s.providers.openai?.key).toBe(KEY);
    expect(s.providers.claude?.connected).toBe(true);
    spy.mockRestore();
  });

  it('refuses a body that is too large or not JSON, and writes nothing', async () => {
    expect((await put({ exportDir: 'x'.repeat(20_000) })).status).toBe(413);
    const res = await handleSettings(
      new Request('http://localhost:3200/api/settings', { method: 'PUT', body: '{ not json' })
    );
    expect(res.status).toBe(400);
    expect(existsSync(settingsFile())).toBe(false);
  });
});

describe('the key stays out of everything but the settings file', () => {
  const root = path.resolve(import.meta.dirname, '..', '..', '..');
  const sources = (folder: string): string[] =>
    readdirSync(folder, { withFileTypes: true }).flatMap((e) =>
      e.name === 'node_modules' || e.name.startsWith('.') || e.name === 'out'
        ? []
        : e.isDirectory()
          ? sources(path.join(folder, e.name))
          : /\.(ts|tsx|mjs|cjs|json)$/.test(e.name)
            ? [path.join(folder, e.name)]
            : []
    );

  it('the site, the packages and the export never read the settings file', () => {
    const readers = [...sources(path.join(root, 'apps', 'site')), ...sources(path.join(root, 'packages'))].filter((f) =>
      /portfolioforge\.local|PF_SETTINGS_FILE/.test(readFileSync(f, 'utf8'))
    );
    expect(readers).toEqual([]);
  });

  it('in the builder only settings.ts names the file, and the browser code never imports it for more than types', () => {
    const builder = sources(path.join(root, 'apps', 'builder')).filter((f) => !/\.test\.ts$/.test(f));
    const naming = builder.filter((f) => /PF_SETTINGS_FILE/.test(readFileSync(f, 'utf8')));
    expect(naming.map((f) => path.basename(f))).toEqual(['settings.ts']);
    const client = builder.filter((f) => /^'use client';/.test(readFileSync(f, 'utf8')));
    expect(client.length).toBeGreaterThan(5);
    // Any import that is not `import type`: named, default, namespace or side effect.
    const serverImport =
      /^import\s+(?!type\s)(?:[^;]*?\sfrom\s+)?'[^']*\/(settings|ai\/server|ai\/providers)(\/[^']*)?'/m;
    for (const line of [
      "import { readSettings } from '../lib/settings';",
      "import * as settings from '../settings';",
      "import settings from './lib/settings';",
      "import '../lib/ai/server';",
      "import { anthropic } from '../ai/providers/anthropic';"
    ])
      expect(line).toMatch(serverImport);
    expect("import type { PublicSettings } from '../settings';").not.toMatch(serverImport);
    for (const f of client) expect(readFileSync(f, 'utf8'), f).not.toMatch(serverImport);
  });

  /** The files under `folders` (those that exist) that hold any of `secrets`, and how many files were read. */
  const holding = (folders: string[], secrets: string[]) => {
    const files = folders
      .filter((f) => existsSync(f))
      .flatMap((f) =>
        statSync(f).isFile()
          ? [f]
          : readdirSync(f, { recursive: true, withFileTypes: true })
              .filter((e) => e.isFile())
              .map((e) => path.join(e.parentPath, e.name))
      );
    const found = files.filter((file) => {
      const text = readFileSync(file, 'latin1');
      return secrets.some((s) => text.includes(s));
    });
    return { found, read: files.length };
  };

  it('the scan finds a key where there is one', () => {
    writeFileSync(path.join(dir, 'page.js'), `const x = "${KEY}";`);
    expect(holding([dir], [KEY]).found).toEqual([path.join(dir, 'page.js')]);
  });

  it('a key saved through the route is in the settings file only: not in the site, its build or the browser bundles', async () => {
    expect((await put({ provider: 'openai', key: KEY })).status).toBe(200);
    expect(readFileSync(settingsFile(), 'utf8')).toContain(KEY);
    // The author's own saved keys too, when this checkout has a settings file.
    const own = path.join(repoRoot(), '.portfolioforge.local.json');
    const theirs = existsSync(own)
      ? Object.values(JSON.parse(readFileSync(own, 'utf8')).providers ?? {}).flatMap((p) =>
          typeof (p as { key?: unknown }).key === 'string' ? [(p as { key: string }).key] : []
        )
      : [];
    const site = path.join(root, 'apps', 'site');
    const { found, read } = holding(
      [
        path.join(site, 'portfolio.config.json'),
        path.join(site, 'public'),
        path.join(site, 'out'),
        path.join(root, 'apps', 'builder', '.next', 'static')
      ],
      [KEY, ...theirs]
    );
    expect(read).toBeGreaterThan(0);
    expect(found).toEqual([]);
  });

  it('the repo root is found from any folder inside it, and the file is written for its owner only', async () => {
    expect(repoRoot(path.join(root, 'apps', 'builder', 'lib'))).toBe(root);
    expect(repoRoot(root)).toBe(root);
    await writeSettings({ providers: {} });
    // Windows has no owner-only mode bits to check.
    if (process.platform !== 'win32') expect(statSync(settingsFile()).mode & 0o777).toBe(0o600);
  });

  it('an empty PF_SETTINGS_FILE or PF_EXPORT_DIR is not used', () => {
    vi.stubEnv('PF_SETTINGS_FILE', '');
    vi.stubEnv('PF_EXPORT_DIR', '');
    expect(settingsFile()).toBe(path.join(repoRoot(), '.portfolioforge.local.json'));
    expect(exportDir({ providers: {} })).toBe(path.join(repoRoot(), 'export'));
  });
});
