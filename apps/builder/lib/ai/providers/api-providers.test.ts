import { createServer, type IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AskRequest } from '../types';
import { anthropic } from './anthropic';
import { gemini, geminiRequest, geminiText } from './gemini';
import { baseUrlOk, jsonReply } from './http';
import { openai } from './openai';
import { compatibleRequest, compatibleText, openaiCompatible } from './openai-compatible';

// The API key providers against a fake HTTP server on 127.0.0.1, or a stubbed fetch for fixed hosts. Never a
// real provider.

const KEY = 'sk-test-0123456789abcdWXYZ';
const request: AskRequest = {
  system: 'You edit one section.',
  user: 'Instruction:\nAdd React',
  schema: { type: 'object' }
};
const reply = { items: [{ name: 'React', group: 'Languages' }] };
const never = new AbortController().signal;

type Seen = { method?: string; url?: string; headers: IncomingMessage['headers']; body: string };
/** A local server: `answer` gets each request, and every request is kept in `seen`. */
function fakeServer(answer: (seen: Seen, res: import('node:http').ServerResponse) => void) {
  const seen: Seen[] = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const s = { method: req.method, url: req.url, headers: req.headers, body };
      seen.push(s);
      answer(s, res);
    });
  });
  return {
    seen,
    server,
    start: () =>
      new Promise<string>((done) =>
        server.listen(0, '127.0.0.1', () => done(`http://127.0.0.1:${(server.address() as AddressInfo).port}`))
      ),
    stop: () => new Promise<void>((done) => (server.closeAllConnections(), server.close(() => done())))
  };
}
const json = (res: import('node:http').ServerResponse, body: unknown, status = 200) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

let mode = 'ok';
const api = fakeServer((s, res) => {
  if (mode === 'hang') return;
  if (mode === 'redirect') {
    res.writeHead(302, { Location: `${other.url}/v1/models` });
    return res.end();
  }
  if (mode === '401') return json(res, { error: { message: `bad key ${KEY}` } }, 401);
  if (mode === '429') return json(res, { error: { message: 'slow down' } }, 429);
  if (s.url?.endsWith('/models'))
    return json(res, { object: 'list', data: [{ id: 'vendor/model-a' }, { id: 'model-b:8b' }] });
  json(res, { choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(reply) } }] });
});
const other = Object.assign(
  fakeServer((_s, res) => json(res, { data: [{ id: 'elsewhere' }] })),
  { url: '' }
);
let base = '';
beforeAll(async () => {
  base = `${await api.start()}/v1`;
  other.url = (await other.start()).replace('127.0.0.1', 'localhost');
});
afterAll(async () => {
  await api.stop();
  await other.stop();
});
afterEach(() => {
  mode = 'ok';
  api.seen.length = 0;
  other.seen.length = 0;
  vi.unstubAllGlobals();
});
const local = () => ({ key: KEY, model: 'vendor/model-a', baseUrl: base });

describe('the base URL', () => {
  it('is https://, or http:// to this computer only', () => {
    expect(baseUrlOk('https://openrouter.ai/api/v1')).toBe(true);
    expect(baseUrlOk('http://localhost:11434/v1')).toBe(true);
    expect(baseUrlOk('http://127.0.0.1:1234/v1')).toBe(true);
    for (const bad of [
      'http://example.com/v1',
      'http://localhost.example.com',
      'https://u:p@example.com',
      'file:///etc',
      ''
    ])
      expect(baseUrlOk(bad)).toBe(false);
  });

  it('a non-local http:// address is refused and nothing is sent', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const s = { ...local(), baseUrl: 'http://example.com/v1' };
    expect(openaiCompatible.status(s)).toMatchObject({ ready: false, message: /https/ });
    expect(await openaiCompatible.ask(request, s, never)).toMatchObject({ ok: false, status: 400 });
    expect(await openaiCompatible.listModels(s, never)).toMatchObject({ ok: false });
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('OpenAI-compatible, against a local server', () => {
  it('sends chat completions to the base URL host only, the key as a bearer, the schema in the prompt', async () => {
    expect(await openaiCompatible.ask(request, local(), never)).toEqual({ ok: true, value: reply });
    const [s] = api.seen;
    expect(s).toMatchObject({ method: 'POST', url: '/v1/chat/completions' });
    expect(s!.headers.authorization).toBe(`Bearer ${KEY}`);
    const body = JSON.parse(s!.body);
    expect(body.model).toBe('vendor/model-a');
    expect(body.messages[0]).toEqual({ role: 'system', content: request.system });
    expect(body.messages[1].content).toContain('JSON Schema');
    expect(s!.body).not.toContain(KEY);
    expect(other.seen).toEqual([]);
  });

  it('lists the models at <base URL>/models', async () => {
    expect(await openaiCompatible.listModels(local(), never)).toEqual({
      ok: true,
      models: ['vendor/model-a', 'model-b:8b']
    });
    expect(api.seen[0]).toMatchObject({ method: 'GET', url: '/v1/models' });
  });

  it('a model server on this computer needs no key, and then gets no Authorization header', async () => {
    const s = { ...local(), key: '' };
    expect(openaiCompatible.status(s)).toEqual({ ready: true });
    await openaiCompatible.listModels(s, never);
    expect(api.seen[0]!.headers).not.toHaveProperty('authorization');
    expect(openaiCompatible.status({ ...s, baseUrl: 'https://openrouter.ai/api/v1' })).toMatchObject({
      ready: false,
      message: /API key/
    });
  });

  it('a redirect to another host is refused: the key never reaches it', async () => {
    mode = 'redirect';
    const r = await openaiCompatible.listModels(local(), never);
    expect(r).toMatchObject({ ok: false, message: /another address/ });
    expect(await openaiCompatible.ask(request, local(), never)).toMatchObject({
      ok: false,
      message: /another address/
    });
    expect(other.seen).toEqual([]);
  });

  it.each([
    ['401', 401, /refused the API key/],
    ['429', 429, /limit/]
  ])('HTTP %s: its own message, not the provider text or the key', async (m, status, message) => {
    mode = m;
    for (const r of [
      await openaiCompatible.ask(request, local(), never),
      await openaiCompatible.listModels(local(), never)
    ]) {
      expect(r).toMatchObject({ ok: false, status, message: expect.stringMatching(message) });
      expect(JSON.stringify(r)).not.toContain(KEY);
    }
  });

  it('nothing answering on this computer says to start the model server', async () => {
    const closed = fakeServer(() => undefined);
    const url = await closed.start();
    await closed.stop();
    const r = await openaiCompatible.ask(request, { ...local(), baseUrl: `${url}/v1` }, never);
    expect(r).toMatchObject({
      ok: false,
      status: 502,
      message: /Nothing answers at 127\.0\.0\.1:\d+\. Start the model server/
    });
  });

  it('offline: a host that cannot be reached says to check the connection', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError(`getaddrinfo ENOTFOUND for ${KEY}`);
    });
    const r = await openaiCompatible.listModels({ ...local(), baseUrl: 'https://api.groq.com/openai/v1' }, never);
    expect(r).toMatchObject({ ok: false, message: 'Could not reach api.groq.com. Check your internet connection.' });
    expect(JSON.stringify(r)).not.toContain(KEY);
  });

  it('the time limit (or a Cancel) aborts a request that hangs', async () => {
    mode = 'hang';
    const started = Date.now();
    const r = await openaiCompatible.ask(request, local(), AbortSignal.timeout(100));
    expect(r).toMatchObject({ ok: false, status: 499 });
    expect(Date.now() - started).toBeLessThan(3000);
  });

  it('reads the reply text, a code fence around it, a refusal and a cut-off', () => {
    expect(compatibleText({ choices: [{ message: { content: '{"a":1}' } }] })).toEqual({ ok: true, text: '{"a":1}' });
    expect(jsonReply({ ok: true, text: '```json\n{"a":1}\n```' })).toEqual({ ok: true, value: { a: 1 } });
    expect(compatibleText({ choices: [{ message: { refusal: 'no' } }] }).ok).toBe(false);
    expect(compatibleText({ choices: [{ finish_reason: 'length', message: { content: '{' } }] })).toMatchObject({
      message: /too long/
    });
    expect(compatibleRequest(request, 'm', '', 'http://localhost:1/v1/').url).toBe(
      'http://localhost:1/v1/chat/completions'
    );
  });

  it('reads JSON wrapped the way local and hosted models send it, and still refuses text with none', () => {
    const value = { ok: true, value: { a: 1 } };
    for (const text of [
      '```JSON\n{"a":1}\n```',
      'Here you go:\n```json\n{"a":1}\n```\nDone.',
      '```json{"a":1}```',
      '<think>The user wants {a}.</think>\n{"a":1}',
      'Sure! {"a":1} Hope this helps.'
    ])
      expect(jsonReply({ ok: true, text })).toEqual(value);
    // A fence inside a string of the JSON is not read as the reply.
    const code = { body: 'Run:\n```js\nx()\n```' };
    expect(jsonReply({ ok: true, text: JSON.stringify(code) })).toEqual({ ok: true, value: code });
    expect(jsonReply({ ok: true, text: 'I cannot do {that}.' })).toMatchObject({ ok: false, status: 502 });
    expect(jsonReply({ ok: true, text: 'No JSON here.' })).toMatchObject({ ok: false });
  });

  it('joins the text parts of a content list', () => {
    const content = [
      { type: 'text', text: '{"a":' },
      { type: 'image_url', image_url: 'x' },
      { type: 'text', text: '1}' }
    ];
    expect(compatibleText({ choices: [{ message: { content } }] })).toEqual({ ok: true, text: '{"a":1}' });
    expect(compatibleText({ choices: [{ message: { content: [] } }] }).ok).toBe(false);
  });

  it('has presets with their own docs, each a base URL the rules allow', () => {
    expect(openaiCompatible.presets!.map((p) => p.label)).toEqual([
      'OpenRouter',
      'Groq',
      'Mistral',
      'Ollama (this computer)',
      'LM Studio (this computer)'
    ]);
    for (const p of openaiCompatible.presets!) expect(baseUrlOk(p.baseUrl)).toBe(true);
  });
});

const pages = (bodies: unknown[]) => {
  const fn = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => Response.json(bodies.shift()));
  vi.stubGlobal('fetch', fn);
  return fn;
};

describe('each API key provider: key refused, rate limit, offline, a hang', () => {
  const s = { key: KEY, model: 'model-a', baseUrl: '' };
  it.each([anthropic, openai, gemini])('$id', async (p) => {
    for (const [status, message] of [
      [401, /refused the API key/],
      [403, /refused the API key/],
      [429, /limit/]
    ] as const) {
      vi.stubGlobal('fetch', async () => Response.json({ error: { message: `bad ${KEY}` } }, { status }));
      for (const r of [await p.ask(request, s, never), await p.listModels(s, never)]) {
        expect(r).toMatchObject({ ok: false, status, message: expect.stringMatching(message) });
        expect(JSON.stringify(r)).not.toContain(KEY);
      }
    }
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('fetch failed');
    });
    expect(await p.ask(request, s, never)).toMatchObject({
      ok: false,
      message: /Could not reach .+\. Check your internet connection/
    });
    vi.stubGlobal(
      'fetch',
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) =>
          init.signal!.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
        )
    );
    expect(await p.ask(request, s, AbortSignal.timeout(50))).toMatchObject({ ok: false, status: 499 });
  });
});

describe('model lists that page', () => {
  it('Anthropic: follows after_id while has_more', async () => {
    const fetch = pages([
      { data: [{ id: 'a' }, { id: 'b' }], has_more: true, last_id: 'b' },
      { data: [{ id: 'c' }], has_more: false, last_id: 'c' }
    ]);
    expect(await anthropic.listModels({ key: KEY, model: '', baseUrl: '' }, never)).toEqual({
      ok: true,
      models: ['a', 'b', 'c']
    });
    expect(fetch.mock.calls.map((c) => c[0])).toEqual([
      'https://api.anthropic.com/v1/models?limit=1000',
      'https://api.anthropic.com/v1/models?limit=1000&after_id=b'
    ]);
    // Never a redirect: the key goes to that host only.
    expect(fetch.mock.calls[0]![1].redirect).toBe('manual');
  });

  it('Gemini: follows nextPageToken, keeps text models only, key in x-goog-api-key', async () => {
    const fetch = pages([
      {
        models: [
          { name: 'models/gem-a', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/embed-a', supportedGenerationMethods: ['embedContent'] }
        ],
        nextPageToken: 'next 1'
      },
      { models: [{ name: 'models/gem-b', supportedGenerationMethods: ['generateContent', 'countTokens'] }] }
    ]);
    expect(await gemini.listModels({ key: KEY, model: '', baseUrl: '' }, never)).toEqual({
      ok: true,
      models: ['gem-a', 'gem-b']
    });
    expect(fetch.mock.calls.map((c) => c[0])).toEqual([
      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000',
      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000&pageToken=next%201'
    ]);
    expect((fetch.mock.calls[0]![1].headers as Record<string, string>)['x-goog-api-key']).toBe(KEY);
    expect(fetch.mock.calls[0]![0]).not.toContain(KEY);
  });

  it('stops after 20 pages', async () => {
    const fn = vi.fn(async () => Response.json({ data: [{ id: 'x' }], has_more: true, last_id: 'x' }));
    vi.stubGlobal('fetch', fn);
    await anthropic.listModels({ key: KEY, model: '', baseUrl: '' }, never);
    expect(fn).toHaveBeenCalledTimes(20);
  });
});

describe('Gemini requests', () => {
  it('generateContent with JSON output, the model id encoded in the path, no key in the URL or body', () => {
    const { url, init } = geminiRequest(request, 'gem-a/../x', KEY);
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gem-a%2F..%2Fx:generateContent');
    const body = JSON.parse(init.body as string);
    expect(body.systemInstruction).toEqual({ parts: [{ text: request.system }] });
    expect(body.generationConfig.responseMimeType).toBe('application/json');
    expect(body.contents[0].parts[0].text).toContain('JSON Schema');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json', 'x-goog-api-key': KEY });
    expect(url + (init.body as string)).not.toContain(KEY);
  });

  it('reads the text parts, and names a block, a safety stop and a cut-off', () => {
    const ok = { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: '{"a":' }, { text: '1}' }] } }] };
    expect(geminiText(ok)).toEqual({ ok: true, text: '{"a":1}' });
    expect(geminiText({ promptFeedback: { blockReason: 'SAFETY' } })).toMatchObject({ ok: false, message: /declined/ });
    expect(geminiText({ candidates: [{ finishReason: 'SAFETY' }] })).toMatchObject({ ok: false, message: /declined/ });
    expect(geminiText({ candidates: [{ finishReason: 'MAX_TOKENS' }] })).toMatchObject({
      ok: false,
      message: /too long/
    });
  });
});
