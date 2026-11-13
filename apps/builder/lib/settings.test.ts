import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  settingsFile,
  writeSettings
} from './settings';
import { anthropic } from './ai/providers/anthropic';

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
    expect(providerSettings(s, anthropic)).toEqual({ key: KEY, model: 'model-2', baseUrl: '' });
  });

  it('disconnect removes the key and only the key', () => {
    const s = saved({ disconnect: true }, saved({ provider: 'openai', key: KEY, model: 'model-1' }));
    expect(s.providers.openai).toEqual({ model: 'model-1' });
    expect(publicSettings(s).providers.find((p) => p.id === 'openai')).toMatchObject({ hasKey: false, ready: false });
  });

  it('an empty model goes back to the default', () => {
    const s = saved({ model: '' }, saved({ provider: 'anthropic', model: 'model-1' }));
    expect(publicSettings(s).model).toBe(anthropic.defaultModel);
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
      provider: 'anthropic',
      model: anthropic.defaultModel,
      baseUrl: '',
      keyLast4: '',
      providers: [
        { id: 'anthropic', label: 'Anthropic', kind: 'key', fields: ['key'], hasKey: false, ready: false },
        { id: 'openai', hasKey: false }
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
    expect(JSON.parse(replies[4]!.text).providers[1]).toMatchObject({ id: 'openai', hasKey: true, keyLast4: 'WXYZ' });
    expect(JSON.parse(replies[5]!.text)).toMatchObject({ provider: 'openai', keyLast4: '' });
    expect(readFileSync(settingsFile(), 'utf8')).not.toContain(KEY);
    await put({ provider: 'openai', key: 'short-key' });
    expect(publicSettings(await readSettings())).toMatchObject({ keyLast4: '', providers: [{}, { hasKey: true }] });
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
    for (const f of client)
      expect(readFileSync(f, 'utf8'), f).not.toMatch(
        /import \{[^}]*\} from '[^']*\/(settings|ai\/server|ai\/providers)'/
      );
  });

  it('a built site, when there is one, does not hold a saved key', async () => {
    // The author's own settings file, if this checkout has one: its keys must not be in apps/site/out.
    vi.unstubAllEnvs();
    const out = path.join(root, 'apps', 'site', 'out');
    if (!existsSync(settingsFile()) || !existsSync(out)) return;
    const keys = Object.values((await readSettings()).providers).flatMap((p) => (p.key ? [p.key] : []));
    const files = readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile());
    for (const e of files) {
      const text = readFileSync(path.join(e.parentPath, e.name), 'latin1');
      for (const key of keys) expect(text.includes(key), e.name).toBe(false);
    }
  });
});
