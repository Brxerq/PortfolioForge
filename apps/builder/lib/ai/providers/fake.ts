import { readFile } from 'node:fs/promises';
import { EDIT_LOOK, NEW_SECTION } from '../types';
import type { Provider } from './types';

/**
 * What a test tells the fake to do. It rides in the request itself, so tests that share one server do not
 * get each other's replies: a line `FAKE {...}` in the text that is sent (an instruction, a CV), for example
 * `FAKE {"reply":{"items":[]}}`.
 */
export type FakeRule = {
  /** The reply, as the JSON value a model would send. */
  reply?: unknown;
  /**
   * The reply is the request's own current value with these paths set (`items.0.company`), for a value too long to
   * ride in an instruction. An empty object replies with the value as it is.
   */
  set?: Record<string, unknown>;
  /** The reply to the request that fills a new section (the second request of a section of another kind). */
  section?: unknown;
  /** The reply to the look request a colour, font or theme wish from a section, the profile or the site hands on to. */
  design?: unknown;
  /** Wait this many milliseconds first; a Cancel during the wait ends it. */
  wait?: number;
  /** Fail with this message and status instead. */
  error?: string;
  status?: number;
};

const RULE = /^FAKE (\{.*\})\s*$/gm;

/** The last `FAKE {...}` line in the text, if any. */
export function fakeRule(text: string): FakeRule | null {
  const found = [...text.matchAll(RULE)].at(-1)?.[1];
  if (!found) return null;
  try {
    return JSON.parse(found) as FakeRule;
  } catch {
    return { error: 'The FAKE line is not valid JSON.', status: 400 };
  }
}

/** The request's current value (propose.ts fences it under "Current value:") with each dot path of `set` set. */
function withSet(user: string, set: Record<string, unknown>): unknown {
  const value = JSON.parse(/Current value:\n<content>\n(.*)\n<\/content>/.exec(user)?.[1] ?? '{}') as unknown;
  for (const [path, to] of Object.entries(set)) {
    const keys = path.split('.');
    let at = value as Record<string, unknown>;
    for (const k of keys.slice(0, -1)) at = at[k] as Record<string, unknown>;
    at[keys.at(-1)!] = to;
  }
  return value;
}

/**
 * A provider for tests: no network, no key, the same reply every time. It is listed only when the builder
 * runs with `PF_AI_FAKE=1`. Without a `FAKE` line in the request it replies with the JSON in the file that
 * `PF_AI_FAKE_REPLY` names, or with `{}`.
 */
export const fake: Provider = {
  id: 'fake',
  label: 'Fake provider (tests)',
  kind: 'cli',
  fields: [],
  // A test name, not a real model id: tests send without picking one.
  defaultModel: 'fake-1',
  status: () => ({ ready: true }),
  listModels: async () => ({ ok: true, models: ['fake-1', 'fake-2'] }),
  async ask(req, _settings, signal) {
    const rule = fakeRule(req.user) ?? {};
    // A Cancel that came before this point has fired its event already; waiting for it would wait the full time.
    if (rule.wait && !signal.aborted)
      await new Promise<void>((done) => {
        const timer = setTimeout(done, rule.wait);
        signal.addEventListener('abort', () => (clearTimeout(timer), done()), { once: true });
      });
    if (signal.aborted) return { ok: false, status: 502, message: 'The fake provider was stopped.' };
    if (rule.error) return { ok: false, status: rule.status ?? 502, message: rule.error };
    if ('section' in rule && req.system.startsWith(NEW_SECTION)) return { ok: true, value: rule.section };
    if ('design' in rule && req.system.startsWith(EDIT_LOOK)) return { ok: true, value: rule.design };
    if ('reply' in rule) return { ok: true, value: rule.reply };
    if (rule.set) return { ok: true, value: withSet(req.user, rule.set) };
    const file = process.env.PF_AI_FAKE_REPLY;
    return { ok: true, value: file ? JSON.parse(await readFile(file, 'utf8')) : {} };
  }
};
