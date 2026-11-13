import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { refuse } from '../guard';
import { writeSettings } from '../settings';
import { handleAi } from './server';

const KEY = 'sk-test-0123456789abcdWXYZ';
const reply = { items: [{ name: 'React', group: 'Languages' }] };
let dir = '';
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'pf-ai-'));
  vi.stubEnv('PF_SETTINGS_FILE', path.join(dir, 'settings.json'));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

const request = (body: object, init: RequestInit = {}) =>
  new Request('http://localhost:3200/api/ai', {
    method: 'POST',
    headers: { host: 'localhost:3200', origin: 'http://localhost:3200' },
    body: JSON.stringify({ system: 'You edit one section.', user: 'Instruction:\nAdd React', schema: {}, ...body }),
    ...init
  });
const mockFetch = (body: unknown, status = 200) => {
  const fn = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', fn);
  return fn;
};
const anthropicBody = { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(reply) }] };

describe('POST /api/ai', () => {
  it('answers the builder page only', () => {
    const other = new Request('http://localhost:3200/api/ai', {
      method: 'POST',
      headers: { host: 'localhost:3200', origin: 'https://example.com' }
    });
    expect(refuse(other)?.status).toBe(403);
    expect(refuse(request({}))).toBeNull();
  });

  it('reads the key from the settings file and passes it to the provider only: it is in no reply', async () => {
    await writeSettings({ provider: 'anthropic', providers: { anthropic: { key: KEY, model: 'model-saved' } } });
    const fetch = mockFetch(anthropicBody);
    const res = await handleAi(request({ provider: 'anthropic' }));
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ result: reply });
    expect(text).not.toContain(KEY);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect((init.headers as Record<string, string>)['x-api-key']).toBe(KEY);
    expect(JSON.parse(init.body as string).model).toBe('model-saved');
    // The model the screen shows wins over the saved one.
    await handleAi(request({ provider: 'anthropic', model: 'model-shown' }));
    expect(JSON.parse(fetch.mock.calls[1]![1].body as string).model).toBe('model-shown');
  });

  it('takes no key from the request: a header or body key is ignored', async () => {
    const fetch = mockFetch(anthropicBody);
    const res = await handleAi(
      request({ provider: 'anthropic', key: KEY }, { headers: { 'x-ai-key': KEY, origin: 'http://localhost:3200' } })
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Add your API key first.' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('one provider’s key never goes to another', async () => {
    await writeSettings({ provider: 'anthropic', providers: { anthropic: { key: KEY } } });
    const fetch = mockFetch({});
    expect((await handleAi(request({ provider: 'openai' }))).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('a provider failure keeps its status and never holds the key', async () => {
    await writeSettings({ providers: { anthropic: { key: KEY } } });
    mockFetch({ error: { message: `Incorrect key ${KEY}` } }, 401);
    const res = await handleAi(request({ provider: 'anthropic' }));
    const text = await res.text();
    expect(res.status).toBe(401);
    expect(text).toMatch(/API key/);
    expect(text).not.toContain(KEY);
  });

  it('sends nothing for a bad provider, model or input, or a body that is too large', async () => {
    await writeSettings({ providers: { anthropic: { key: KEY } } });
    const fetch = mockFetch(anthropicBody);
    const status = async (body: object) => (await handleAi(request(body))).status;
    expect(await status({ provider: 'other' })).toBe(400);
    // The fake provider does not exist outside tests.
    expect(await status({ provider: 'fake' })).toBe(400);
    expect(await status({ provider: 'anthropic', model: 'a b' })).toBe(400);
    expect(await status({ provider: 'anthropic', user: ' ' })).toBe(400);
    expect(await status({ provider: 'anthropic', schema: undefined })).toBe(400);
    expect(await status({ provider: 'anthropic', schema: null })).toBe(400);
    expect(await status({ provider: 'anthropic', schema: [] })).toBe(400);
    expect(await status({ provider: 'anthropic', user: 'x'.repeat(400_001) })).toBe(413);
    const notJson = new Request('http://localhost:3200/api/ai', { method: 'POST', body: '{ not json' });
    expect((await handleAi(notJson)).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  describe('with the fake provider', () => {
    beforeEach(() => vi.stubEnv('PF_AI_FAKE', '1'));
    const fake = (rule: object, init?: RequestInit) =>
      request({ provider: 'fake', user: `Instruction:\nAdd React\nFAKE ${JSON.stringify(rule)}` }, init);

    it('returns the scripted reply without a key or the network', async () => {
      const fetch = mockFetch({});
      const res = await handleAi(fake({ reply }));
      expect(await res.json()).toEqual({ result: reply });
      expect(fetch).not.toHaveBeenCalled();
    });

    it('Cancel: when the browser drops the request, the provider call is stopped', async () => {
      const control = new AbortController();
      const started = Date.now();
      const waiting = handleAi(fake({ wait: 60_000, reply }, { signal: control.signal }));
      setTimeout(() => control.abort(), 20);
      const res = await waiting;
      expect(Date.now() - started).toBeLessThan(2000);
      expect(res.status).toBe(499);
      expect(await res.json()).toEqual({ error: 'Cancelled' });
    });

    it('stops at the time limit and says so', async () => {
      const res = await handleAi(fake({ wait: 60_000, reply }), 30);
      expect(res.status).toBe(504);
      expect((await res.json()).error).toMatch(/did not answer/);
    });
  });
});
