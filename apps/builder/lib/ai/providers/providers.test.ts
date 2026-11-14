import { readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toJson } from '../../json-schema';
import { registry } from '@portfolioforge/sections';
import type { AskRequest } from '../types';
import { anthropic, anthropicRequest, anthropicText } from './anthropic';
import { fake, fakeRule } from './fake';
import { gemini } from './gemini';
import { openai, openaiRequest, openaiText } from './openai';
import { providerById, providers } from './index';

const KEY = 'test-key';
const skills = { items: [{ name: 'TypeScript', group: 'Languages' }] };
const request: AskRequest = {
  system: 'You edit one section.',
  user: 'Content:\n{}\n\nInstruction:\nAdd React',
  schema: toJson(registry.skills!.schema)
};
const settings = { key: KEY, model: 'model-1', baseUrl: '' };
const never = new AbortController().signal;

/** A provider reply that carries `value` as its JSON text. */
const anthropicBody = (value: unknown, extra: object = {}) => ({
  stop_reason: 'end_turn',
  // Thinking blocks come first on current models.
  content: [
    { type: 'thinking', thinking: '' },
    { type: 'text', text: JSON.stringify(value) }
  ],
  ...extra
});
const openaiBody = (value: unknown) => ({
  status: 'completed',
  output: [
    { type: 'reasoning', summary: [] },
    { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(value) }] }
  ]
});

const mockFetch = (body: unknown, status = 200) => {
  const fn = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', fn);
  return fn;
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('the provider registry', () => {
  it('lists one entry per file, with unique ids and every part of the shape', () => {
    vi.stubEnv('PF_AI_FAKE', '1');
    const files = readdirSync(import.meta.dirname)
      .filter((f) => !/^(index|types|http)\.ts$|\.test\.ts$/.test(f))
      .map((f) => f.replace(/\.ts$/, ''));
    expect(
      providers()
        .map((p) => p.id)
        .sort()
    ).toEqual(files.sort());
    for (const p of providers()) {
      expect(p.label).toBeTruthy();
      expect(['cli', 'key']).toContain(p.kind);
      // No model id in code: only the test provider has one.
      expect(p.defaultModel === undefined).toBe(p.id !== 'fake');
      for (const fn of [p.status, p.listModels, p.ask]) expect(fn).toBeTypeOf('function');
      expect(providerById(p.id)).toBe(p);
    }
  });

  it('the fake provider is on offer only with PF_AI_FAKE=1', () => {
    const listed = ['claude', 'codex', 'anthropic', 'openai', 'gemini', 'openai-compatible'];
    expect(providers().map((p) => p.id)).toEqual(listed);
    expect(providerById('fake')).toBeUndefined();
    vi.stubEnv('PF_AI_FAKE', '1');
    expect(providers().map((p) => p.id)).toEqual(['fake', ...listed]);
  });

  it('a key provider is not ready without a key', () => {
    expect(anthropic.status({ ...settings, key: '' })).toMatchObject({ ready: false, message: /API key/ });
    expect(openai.status({ ...settings, key: 'has a space' }).ready).toBe(false);
    expect(openai.status(settings)).toEqual({ ready: true });
    // Then it needs a model: the person picks one from the list.
    expect(gemini.status({ ...settings, model: '' })).toMatchObject({ ready: false, message: /Pick a model/ });
  });
});

describe('the requests', () => {
  it('Anthropic: Messages API, key in x-api-key, JSON schema output', () => {
    const { url, init } = anthropicRequest(request, 'claude-sonnet-5-5', KEY);
    const body = JSON.parse(init.body as string);
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(init.headers).toEqual({
      'Content-Type': 'application/json',
      'x-api-key': KEY,
      'anthropic-version': '2026-10-21'
    });
    expect(body.model).toBe('claude-sonnet-5-5');
    expect(body.messages).toEqual([{ role: 'user', content: request.user }]);
    expect(body.output_config.format.type).toBe('json_schema');
    expect(body.output_config.format.schema.additionalProperties).toBe(false);
    // Refused by current models and API version.
    for (const gone of ['temperature', 'thinking', 'tool_choice']) expect(body).not.toHaveProperty(gone);
    expect(init.body).not.toContain(KEY);
  });

  it('OpenAI: Responses API, bearer key, strict JSON schema, not stored', () => {
    const { url, init } = openaiRequest(request, 'gpt-6.1-sol', KEY);
    const body = JSON.parse(init.body as string);
    expect(url).toBe('https://api.openai.com/v1/responses');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` });
    expect(body).toMatchObject({
      model: 'gpt-6.1-sol',
      store: false,
      input: request.user,
      instructions: request.system
    });
    expect(body.text.format).toMatchObject({ type: 'json_schema', strict: true, name: 'reply' });
    expect(init.body).not.toContain(KEY);
  });
});

describe('the reply text', () => {
  it('reads the text block after thinking, and the message item after reasoning', () => {
    expect(anthropicText(anthropicBody(skills))).toEqual({ ok: true, text: JSON.stringify(skills) });
    expect(openaiText(openaiBody(skills))).toEqual({ ok: true, text: JSON.stringify(skills) });
  });

  it('names a refusal and a cut-off reply', () => {
    expect(anthropicText(anthropicBody({}, { stop_reason: 'refusal' })).ok).toBe(false);
    expect(anthropicText(anthropicBody({}, { stop_reason: 'max_tokens' })).ok).toBe(false);
    expect(openaiText({ status: 'incomplete', output: [] }).ok).toBe(false);
    const refusal = {
      status: 'completed',
      output: [{ type: 'message', content: [{ type: 'refusal', refusal: 'No' }] }]
    };
    expect(openaiText(refusal).ok).toBe(false);
  });
});

describe('ask', () => {
  it('returns the JSON value from each provider, sent once with the key', async () => {
    const fetch = mockFetch(anthropicBody(skills));
    expect(await anthropic.ask(request, settings, never)).toEqual({ ok: true, value: skills });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect((fetch.mock.calls[0]![1].headers as Record<string, string>)['x-api-key']).toBe(KEY);
    mockFetch(openaiBody(skills));
    expect(await openai.ask(request, settings, never)).toEqual({ ok: true, value: skills });
  });

  it.each([
    [401, /API key/],
    [429, /limit/],
    [403, /API key/],
    [529, /busy/],
    [404, /does not know this model/],
    [400, /HTTP 400.*pick another/]
  ])('HTTP %i gets its own message, without the provider text or the key', async (status, message) => {
    mockFetch({ error: { message: `Incorrect key ${KEY}` } }, status);
    const r = await anthropic.ask(request, settings, never);
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(message) });
    expect(JSON.stringify(r)).not.toContain(KEY);
  });

  it('names a network failure, text that is not JSON, and an empty reply', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError(`fetch failed for ${KEY}`);
    });
    const down = await openai.ask(request, settings, never);
    expect(down).toMatchObject({ ok: false, status: 502 });
    expect(JSON.stringify(down)).not.toContain(KEY);
    mockFetch({ stop_reason: 'end_turn', content: [{ type: 'text', text: 'not json' }] });
    expect(await anthropic.ask(request, settings, never)).toMatchObject({ ok: false, message: /not valid JSON/ });
    mockFetch({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: '' }] }] });
    expect(await openai.ask(request, settings, never)).toMatchObject({ ok: false, message: /empty/ });
  });

  it('passes the signal on, so a Cancel stops the request', async () => {
    const fetch = mockFetch(anthropicBody(skills));
    const control = new AbortController();
    await anthropic.ask(request, settings, control.signal);
    expect(fetch.mock.calls[0]![1].signal).toBe(control.signal);
  });

  it('lists model ids', async () => {
    const fetch = mockFetch({ data: [{ id: 'model-a' }, { id: 'model-b' }, { name: 'no id' }] });
    expect(await anthropic.listModels(settings, never)).toEqual({ ok: true, models: ['model-a', 'model-b'] });
    expect(fetch.mock.calls[0]![0]).toBe('https://api.anthropic.com/v1/models?limit=1000');
    expect((fetch.mock.calls[0]![1].headers as Record<string, string>)['x-api-key']).toBe(KEY);
    expect(await openai.listModels(settings, never)).toEqual({ ok: true, models: ['model-a', 'model-b'] });
    expect(fetch.mock.calls[1]![0]).toBe('https://api.openai.com/v1/models');
    expect((fetch.mock.calls[1]![1].headers as Record<string, string>).Authorization).toBe(`Bearer ${KEY}`);
  });
});

describe('the fake provider', () => {
  const ask = (user: string, signal = never) => fake.ask({ ...request, user }, settings, signal);

  it('needs no key and calls no network', async () => {
    const fetch = mockFetch({});
    expect(fake.status({ key: '', model: '', baseUrl: '' })).toEqual({ ready: true });
    expect(await ask('Instruction:\nanything')).toEqual({ ok: true, value: {} });
    expect(await fake.listModels(settings, never)).toEqual({ ok: true, models: ['fake-1', 'fake-2'] });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('replies as the FAKE line in the request says, the same every time', async () => {
    const user = `Instruction:\nKeep one\nFAKE ${JSON.stringify({ reply: skills })}`;
    expect(await ask(user)).toEqual({ ok: true, value: skills });
    expect(await ask(user)).toEqual({ ok: true, value: skills });
    expect(await ask('FAKE {"error":"The provider is busy.","status":503}')).toEqual({
      ok: false,
      status: 503,
      message: 'The provider is busy.'
    });
    // The last line wins, and a line that is not JSON says so.
    expect(fakeRule('FAKE {"reply":1}\nFAKE {"reply":2}')).toEqual({ reply: 2 });
    expect(await ask('FAKE {broken}')).toMatchObject({ ok: false, status: 400 });
  });

  it('replies from the PF_AI_FAKE_REPLY file when the request has no FAKE line', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'pf-fake-'));
    writeFileSync(path.join(dir, 'reply.json'), JSON.stringify(skills));
    vi.stubEnv('PF_AI_FAKE_REPLY', path.join(dir, 'reply.json'));
    expect(await ask('Instruction:\nanything')).toEqual({ ok: true, value: skills });
    rmSync(dir, { recursive: true, force: true });
  });

  it('a Cancel ends a wait at once', async () => {
    const control = new AbortController();
    const started = Date.now();
    const waiting = ask('FAKE {"wait":60000,"reply":{}}', control.signal);
    control.abort();
    expect((await waiting).ok).toBe(false);
    expect(Date.now() - started).toBeLessThan(2000);
  });
});
