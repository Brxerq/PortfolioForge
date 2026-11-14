import { afterEach, describe, expect, it, vi } from 'vitest';
import { askServer, forgetOldKey, listModels, OLD_KEY, oldStoredKey, saveAiSettings } from './client';

const KEY = 'sk-test-0123456789abcdWXYZ';
const request = { system: 'You edit one section.', user: 'Instruction:\nAdd React', schema: {} };

/** A browser storage stand-in that records every write. */
const storage = (start: Record<string, string> = {}) => {
  const stored = new Map(Object.entries(start));
  const setItem = vi.fn((k: string, v: string) => void stored.set(k, v));
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => stored.get(k) ?? null,
    setItem,
    removeItem: (k: string) => void stored.delete(k)
  });
  return { stored, setItem };
};
const mockFetch = (body: unknown, status = 200) => {
  const fn = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', fn);
  return fn;
};
afterEach(() => vi.unstubAllGlobals());

describe('askServer', () => {
  it('sends the provider, the model and the request to the builder route: no key, in no header', async () => {
    const { setItem } = storage();
    const fetch = mockFetch({ result: { items: [] } });
    const r = await askServer({ provider: 'openai', model: 'model-1' })(request);
    expect(r).toEqual({ ok: true, value: { items: [] } });
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('/api/ai');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(JSON.parse(init.body as string)).toEqual({ provider: 'openai', model: 'model-1', ...request });
    expect(setItem).not.toHaveBeenCalled();
  });

  it('passes the route’s refusal on with its status', async () => {
    mockFetch({ error: 'Add your API key first.' }, 400);
    expect(await askServer({ provider: 'openai', model: '' })(request)).toEqual({
      ok: false,
      message: 'Add your API key first.',
      status: 400
    });
  });

  it('Cancel aborts the request and is not an error to show', async () => {
    vi.stubGlobal(
      'fetch',
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) =>
          init.signal!.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
        )
    );
    const control = new AbortController();
    const waiting = askServer({ provider: 'fake', model: 'fake-1' })(request, control.signal);
    control.abort();
    expect(await waiting).toEqual({ ok: false, message: 'Cancelled', cancelled: true });
  });

  it('names a builder that cannot be reached', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('fetch failed');
    });
    expect(await askServer({ provider: 'openai', model: '' })(request)).toMatchObject({
      ok: false,
      message: expect.stringMatching(/could not be reached/)
    });
  });
});

describe('the key in the browser', () => {
  it('goes to the settings route once, in the save, and is never put in browser storage', async () => {
    const { setItem, stored } = storage();
    const fetch = mockFetch({ provider: 'openai', model: 'model-1', keyLast4: 'WXYZ', providers: [] });
    expect(await saveAiSettings({ provider: 'openai', key: KEY })).toBeUndefined();
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('/api/settings');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body as string)).toEqual({ provider: 'openai', key: KEY });
    expect(setItem).not.toHaveBeenCalled();
    expect([...stored.values()].join()).not.toContain(KEY);
  });

  it('a refused save returns the reason', async () => {
    storage();
    mockFetch({ error: 'This model id is not valid.' }, 400);
    expect(await saveAiSettings({ model: 'a b' })).toBe('This model id is not valid.');
  });

  it('finds a key an older version left in storage, and forgets it on request', () => {
    const { stored } = storage({ [OLD_KEY]: JSON.stringify({ provider: 'openai', model: 'model-1', key: KEY }) });
    expect(oldStoredKey()).toEqual({ provider: 'openai', model: 'model-1', key: KEY });
    forgetOldKey();
    expect(stored.has(OLD_KEY)).toBe(false);
    expect(oldStoredKey()).toBeNull();
  });

  it('an old entry without a key is removed; a broken one or no storage is nothing to move', () => {
    const { stored } = storage({ [OLD_KEY]: JSON.stringify({ provider: 'openai', key: '' }) });
    expect(oldStoredKey()).toBeNull();
    expect(stored.has(OLD_KEY)).toBe(false);
    storage({ [OLD_KEY]: '{ not json' });
    expect(oldStoredKey()).toBeNull();
    vi.unstubAllGlobals();
    expect(oldStoredKey()).toBeNull();
    expect(() => forgetOldKey()).not.toThrow();
  });
});

describe('listModels and replies that are not JSON', () => {
  it('asks the builder route for the list, with refresh only on Refresh', async () => {
    const fetch = mockFetch({ models: ['model-a'] });
    expect(await listModels('openai', false)).toEqual({ ok: true, models: ['model-a'] });
    expect(fetch.mock.calls[0]![0]).toBe('/api/ai/models');
    expect(JSON.parse(fetch.mock.calls[0]![1].body as string)).toEqual({ provider: 'openai' });
    await listModels('openai', true);
    expect(JSON.parse(fetch.mock.calls[1]![1].body as string)).toEqual({ provider: 'openai', refresh: true });
    mockFetch({ error: 'The provider refused the API key.' }, 401);
    expect(await listModels('openai', false)).toEqual({ ok: false, message: 'The provider refused the API key.' });
  });

  it('a reply that is not JSON is not "the builder could not be reached"', async () => {
    vi.stubGlobal('fetch', async () => new Response('Wrong origin', { status: 403 }));
    expect(await askServer({ provider: 'openai', model: 'm' })(request)).toMatchObject({
      message: /refused this page/
    });
    vi.stubGlobal('fetch', async () => new Response('<html>crash</html>', { status: 500 }));
    expect(await listModels('openai', false)).toMatchObject({ message: /could not be read \(HTTP 500\)/ });
    expect(await saveAiSettings({ model: 'm' })).toMatch(/could not be read \(HTTP 500\)/);
  });
});
