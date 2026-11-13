import { afterEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { registry } from '@portfolioforge/sections';
import { applyCv, buildPrompt, changes, CvFill, CV_MAX, dropNulls, outputSchema, parseReply, type AiTask } from './ai';
import { AI_KEY, askAi, loadAiSettings, saveAiSettings } from './ai-client';
import { handleAi, providerRequest, replyText, runAi } from './ai-provider';
import { check } from './check';
import { refuse } from './guard';
import { toJson, type Json } from './json-schema';

const KEY = 'test-key';
const skills = { items: [{ name: 'TypeScript', group: 'Languages' }] };
const sectionTask: AiTask = {
  task: 'section',
  payload: { kind: 'skills', content: skills, instruction: 'Add React to Languages' }
};
const newSkills = { items: [...skills.items, { name: 'React', group: 'Languages' }] };

const cv = {
  profile: { name: 'Hassaan', headline: 'Full-stack developer', email: 'hassaan@example.com' },
  experience: [
    {
      company: 'Acme Labs',
      current: true,
      side: false,
      positions: [{ title: 'Developer', start: '03.2024', highlights: ['Built the billing page'], skills: ['React'] }]
    }
  ],
  education: [{ school: 'Example University', degree: 'BSc Computer Science', open: false, skills: [] }],
  certifications: [],
  skills: [{ name: 'React', group: 'Frontend' }],
  projects: [{ title: 'Pulse Board', role: 'Author', skills: [], client: false }]
};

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
afterEach(() => vi.unstubAllGlobals());

const keywords = (schema: unknown, into = new Set<string>()) => {
  if (Array.isArray(schema)) schema.forEach((s) => keywords(s, into));
  else if (schema && typeof schema === 'object')
    for (const [k, v] of Object.entries(schema)) {
      into.add(k);
      // Property names are not keywords.
      if (k === 'properties') Object.values(v as object).forEach((p) => keywords(p, into));
      else keywords(v, into);
    }
  return into;
};
const optionals = (j: Json): number =>
  (j.items ? optionals(j.items) : 0) +
  Object.entries(j.properties ?? {}).reduce((n, [k, p]) => n + (j.required?.includes(k) ? 0 : 1) + optionals(p), 0);

describe('outputSchema', () => {
  const ALLOWED = ['type', 'properties', 'required', 'items', 'enum', 'const', 'additionalProperties', 'anyOf'];
  const all: [string, Json][] = [
    ['cv', toJson(CvFill)],
    ...Object.values(registry).map((d): [string, Json] => [d.kind, toJson(d.schema)])
  ];

  it.each(all)('%s: only keywords both providers take, and within their limits', (_name, json) => {
    for (const nullable of [false, true])
      expect([...keywords(outputSchema(json, nullable))].filter((k) => !ALLOWED.includes(k))).toEqual([]);
    // Anthropic: at most 24 optional fields, or 16 unions, in one schema.
    expect(optionals(json)).toBeLessThanOrEqual(16);
  });

  it('OpenAI form: every field required, the optional ones nullable; dropNulls undoes it', () => {
    const strict = outputSchema(toJson(registry.experience!.schema), true) as {
      properties: { items: { items: { required: string[]; properties: Record<string, unknown> } } };
    };
    const item = strict.properties.items.items;
    expect(item.required).toEqual(Object.keys(item.properties));
    expect(item.properties.href).toEqual({ anyOf: [{ type: 'string' }, { type: 'null' }] });
    expect(dropNulls({ a: null, b: [{ c: null, d: 1 }] })).toEqual({ b: [{ d: 1 }] });
  });
});

describe('providerRequest', () => {
  const prompt = buildPrompt(sectionTask);
  if (!prompt.ok) throw new Error(prompt.message);

  it('Anthropic: Messages API, key in x-api-key, JSON schema output', () => {
    const { url, init } = providerRequest('anthropic', 'claude-sonnet-5-5', KEY, prompt);
    const body = JSON.parse(init.body as string);
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(init.headers).toEqual({
      'Content-Type': 'application/json',
      'x-api-key': KEY,
      'anthropic-version': '2026-10-21'
    });
    expect(body.model).toBe('claude-sonnet-5-5');
    expect(body.messages).toEqual([{ role: 'user', content: prompt.user }]);
    expect(body.output_config.format.type).toBe('json_schema');
    expect(body.output_config.format.schema.additionalProperties).toBe(false);
    // Refused by current models and API version.
    for (const gone of ['temperature', 'thinking', 'tool_choice']) expect(body).not.toHaveProperty(gone);
    expect(init.body).not.toContain(KEY);
  });

  it('OpenAI: Responses API, bearer key, strict JSON schema, not stored', () => {
    const { url, init } = providerRequest('openai', 'gpt-6.1-sol', KEY, prompt);
    const body = JSON.parse(init.body as string);
    expect(url).toBe('https://api.openai.com/v1/responses');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` });
    expect(body).toMatchObject({ model: 'gpt-6.1-sol', store: false, input: prompt.user, instructions: prompt.system });
    expect(body.text.format).toMatchObject({ type: 'json_schema', strict: true, name: 'reply' });
    expect(init.body).not.toContain(KEY);
  });

  it('the prompt forbids invented facts and carries the limits', () => {
    expect(prompt.system).toMatch(/Never invent facts/);
    expect(prompt.user).toContain('"maxLength":40');
    const cvPrompt = buildPrompt({ task: 'cv', payload: { text: 'Hassaan, developer at Acme Labs' } });
    expect(cvPrompt.ok && cvPrompt.system).toMatch(/Use only what the CV says/);
  });
});

describe('replyText', () => {
  it('reads the text block after thinking, and the message item after reasoning', () => {
    expect(replyText('anthropic', anthropicBody(newSkills))).toEqual({ ok: true, text: JSON.stringify(newSkills) });
    expect(replyText('openai', openaiBody(newSkills))).toEqual({ ok: true, text: JSON.stringify(newSkills) });
  });

  it('names a refusal and a cut-off reply', () => {
    expect(replyText('anthropic', anthropicBody({}, { stop_reason: 'refusal' })).ok).toBe(false);
    expect(replyText('anthropic', anthropicBody({}, { stop_reason: 'max_tokens' })).ok).toBe(false);
    expect(replyText('openai', { status: 'incomplete', output: [] }).ok).toBe(false);
    const refusal = {
      status: 'completed',
      output: [{ type: 'message', content: [{ type: 'refusal', refusal: 'No' }] }]
    };
    expect(replyText('openai', refusal).ok).toBe(false);
  });
});

describe('runAi', () => {
  const run = (provider: string, task: AiTask = sectionTask) => runAi({ provider, model: 'model-1', key: KEY, task });

  it('returns the checked content from each provider', async () => {
    mockFetch(anthropicBody(newSkills));
    expect(await run('anthropic')).toEqual({ ok: true, result: newSkills });
    // OpenAI's strict mode has no optional fields: a null stands for "left out".
    mockFetch(openaiBody({ ...cv, profile: { ...cv.profile, location: null } }));
    const r = await run('openai', { task: 'cv', payload: { text: 'Hassaan, developer at Acme Labs' } });
    expect(r).toEqual({ ok: true, result: cv });
  });

  it('refuses AI output that does not fit the schema', async () => {
    for (const bad of [
      { items: [{ name: 'React' }] },
      { items: [{ name: 'x'.repeat(41), group: 'Languages' }] },
      { items: [], extra: '<script>' },
      'text'
    ]) {
      mockFetch(anthropicBody(bad));
      expect(await run('anthropic')).toMatchObject({ ok: false, status: 422 });
    }
  });

  it.each([
    [401, /API key/],
    [429, /limit/],
    [529, /busy/],
    [400, /model id/]
  ])('HTTP %i gets its own message, without the provider text or the key', async (status, message) => {
    mockFetch({ error: { message: `Incorrect key ${KEY}` } }, status);
    const r = await run('anthropic');
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(message) });
    expect(JSON.stringify(r)).not.toContain(KEY);
  });

  it('names a timeout and a network failure', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new DOMException('timed out', 'TimeoutError');
    });
    expect(await run('openai')).toMatchObject({ ok: false, status: 504 });
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('fetch failed');
    });
    expect(await run('openai')).toMatchObject({ ok: false, status: 502 });
  });

  it('sends nothing for a bad provider, model, key or input', async () => {
    const fetch = mockFetch(anthropicBody(newSkills));
    expect((await run('other')).ok).toBe(false);
    expect((await runAi({ provider: 'openai', model: 'a b', key: KEY, task: sectionTask })).ok).toBe(false);
    expect((await runAi({ provider: 'openai', model: 'model-1', key: '', task: sectionTask })).ok).toBe(false);
    expect((await run('openai', { task: 'cv', payload: { text: 'x'.repeat(CV_MAX + 1) } })).ok).toBe(false);
    expect((await run('openai', { task: 'section', payload: { ...sectionTask.payload, kind: 'nope' } })).ok).toBe(
      false
    );
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('POST /api/ai', () => {
  const request = (headers: Record<string, string>) =>
    new Request('http://localhost:3200/api/ai', {
      method: 'POST',
      headers: { host: 'localhost:3200', 'x-ai-key': KEY, ...headers },
      body: JSON.stringify({ provider: 'anthropic', model: 'claude-sonnet-5-5', ...sectionTask })
    });

  it('answers the builder page only', () => {
    expect(refuse(request({ origin: 'https://example.com' }))?.status).toBe(403);
    expect(refuse(request({ origin: 'http://localhost:3200' }))).toBeNull();
  });

  it('passes the key to the provider only: it is in no reply', async () => {
    const fetch = mockFetch(anthropicBody(newSkills));
    const res = await handleAi(request({ origin: 'http://localhost:3200' }));
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ result: newSkills });
    expect(text).not.toContain(KEY);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect((init.headers as Record<string, string>)['x-api-key']).toBe(KEY);
  });
});

describe('applyCv', () => {
  const fill = CvFill.parse(cv);
  const next = applyCv(demoConfig, fill);

  it('fills the profile and the four sections with content the build accepts', () => {
    expect(check(next).issues).toEqual([]);
    expect(next.profile).toMatchObject(cv.profile);
    // What the CV does not say stays as it was.
    expect(next.profile.socials).toEqual(demoConfig.profile.socials);
    const content = (kind: string) =>
      next.sections.find((s) => s.kind === kind)!.content as { items: { id?: string }[] };
    expect(content('experience').items.map((i) => i.id)).toEqual(['acme-labs']);
    expect(content('projects').items.map((i) => i.id)).toEqual(['pulse-board']);
    expect(content('skills')).toEqual({ items: cv.skills });
    expect(next.sections.map((s) => s.id)).toEqual(demoConfig.sections.map((s) => s.id));
  });

  it('adds a missing section and leaves a kind with nothing found alone', () => {
    const bare = { ...demoConfig, sections: demoConfig.sections.filter((s) => s.kind !== 'skills') };
    const out = applyCv(bare, { ...fill, experience: [], projects: [] });
    expect(check(out).issues).toEqual([]);
    expect(out.sections.at(-1)).toMatchObject({ kind: 'skills', id: 'skills', content: { items: cv.skills } });
    const experience = (c: typeof bare) => c.sections.find((s) => s.kind === 'experience');
    expect(experience(out)).toBe(experience(bare));
  });

  it('gives ids that are unique on the page', () => {
    const twice = { ...fill, projects: [...fill.projects, ...fill.projects, { ...fill.projects[0]!, title: '42' }] };
    const out = applyCv(demoConfig, twice);
    const ids = (out.sections.find((s) => s.kind === 'projects')!.content as { items: { id: string }[] }).items.map(
      (i) => i.id
    );
    expect(ids).toEqual(['pulse-board', 'pulse-board-2', 'item']);
    expect(check(out).issues).toEqual([]);
  });

  it('a picture or link the CV reply made up is caught', () => {
    expect(
      parseReply(
        { task: 'cv', payload: { text: 'cv' } },
        { ...cv, projects: [{ ...cv.projects[0], logo: { asset: 'x' } }] }
      ).ok
    ).toBe(false);
    const bad = applyCv(demoConfig, { ...fill, projects: [{ ...fill.projects[0]!, link: 'javascript:alert(1)' }] });
    expect(check(bad).issues.length).toBeGreaterThan(0);
  });

  it('a list the CV has nothing for keeps what the section has', () => {
    const certifications = (c: typeof next) =>
      (c.sections.find((s) => s.kind === 'education')!.content as { certifications: unknown[] }).certifications;
    expect(certifications(demoConfig).length).toBeGreaterThan(0);
    expect(certifications(next)).toEqual(certifications(demoConfig));
  });
});

describe('the API key', () => {
  const settings = { provider: 'openai', model: 'gpt-6.1-sol', key: KEY } as const;

  it('is stored under its own key, apart from the config', () => {
    const stored = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => stored.get(k) ?? null,
      setItem: (k: string, v: string) => void stored.set(k, v)
    });
    expect(loadAiSettings()).toEqual({ provider: 'anthropic', model: 'claude-sonnet-5-5', key: '' });
    saveAiSettings(settings);
    expect([...stored.keys()]).toEqual([AI_KEY]);
    expect(loadAiSettings()).toEqual(settings);
  });

  it('goes to the builder route in a header, not in the body, and the reply is checked again', async () => {
    const fetch = mockFetch({ result: newSkills });
    expect(await askAi(settings, sectionTask)).toEqual({ ok: true, result: newSkills });
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('/api/ai');
    expect((init.headers as Record<string, string>)['x-ai-key']).toBe(KEY);
    expect(init.body).not.toContain(KEY);
    expect(JSON.parse(init.body as string)).toMatchObject({
      provider: 'openai',
      model: 'gpt-6.1-sol',
      task: 'section'
    });
    mockFetch({ result: { items: [{ name: 'React' }] } });
    expect((await askAi(settings, sectionTask)).ok).toBe(false);
  });
});

describe('changes', () => {
  it('lists the values that differ, by path', () => {
    expect(changes(skills, newSkills)).toEqual([
      { path: 'items[1].name', before: '', after: 'React' },
      { path: 'items[1].group', before: '', after: 'Languages' }
    ]);
    expect(changes(demoConfig, demoConfig)).toEqual([]);
  });
});
