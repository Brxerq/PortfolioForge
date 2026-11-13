import { outputSchema } from '../schema';
import type { AskRequest } from '../types';
import { EMPTY, fetchJson, jsonReply, MAX_TOKENS, modelIds, needsKey, REFUSED, TOO_LONG } from './http';
import type { Provider } from './types';

// Sources: https://developers.openai.com/api/reference/resources/models/methods/list (data[].id, one page),
// https://developers.openai.com/api/docs/guides/structured-outputs (text.format json_schema, strict).
const API = 'https://api.openai.com/v1';
const headers = (key: string) => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${key}` });

/** The Responses API request: strict JSON that follows the schema, not stored. */
export function openaiRequest(req: AskRequest, model: string, key: string): { url: string; init: RequestInit } {
  const body = {
    model,
    instructions: req.system,
    input: req.user,
    max_output_tokens: MAX_TOKENS,
    // OpenAI keeps responses by default; the helper has no use for a stored copy.
    store: false,
    text: { format: { type: 'json_schema', name: 'reply', strict: true, schema: outputSchema(req.schema, true) } }
  };
  return { url: `${API}/responses`, init: { method: 'POST', headers: headers(key), body: JSON.stringify(body) } };
}

type Part = { type?: string; text?: string };

/** The JSON text in a reply body, or why there is none. */
export function openaiText(body: unknown): { ok: true; text: string } | { ok: false; message: string } {
  const b = (body ?? {}) as { status?: unknown; output?: unknown };
  if (b.status === 'incomplete') return { ok: false, message: TOO_LONG };
  const items = Array.isArray(b.output) ? (b.output as { type?: string; content?: Part[] }[]) : [];
  const parts = items.filter((i) => i.type === 'message').flatMap((i) => i.content ?? []);
  if (parts.some((p) => p.type === 'refusal')) return { ok: false, message: REFUSED };
  const text = parts.find((p) => p.type === 'output_text' && typeof p.text === 'string')?.text;
  return text ? { ok: true, text } : { ok: false, message: EMPTY };
}

export const openai: Provider = {
  id: 'openai',
  label: 'OpenAI',
  kind: 'key',
  fields: ['key'],
  status: (s) => needsKey(s.key, s.model),
  listModels: (s, signal) => modelIds(`${API}/models`, headers(s.key), signal),
  async ask(req, s, signal) {
    const { url, init } = openaiRequest(req, s.model, s.key);
    const r = await fetchJson(url, init, signal);
    return r.ok ? jsonReply(openaiText(r.body)) : r;
  }
};
