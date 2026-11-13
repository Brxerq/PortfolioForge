import { outputSchema } from '../schema';
import type { AskRequest } from '../types';
import { EMPTY, fetchJson, jsonReply, MAX_TOKENS, modelIds, needsKey, REFUSED, TOO_LONG } from './http';
import type { Provider } from './types';

const API = 'https://api.anthropic.com/v1';
const headers = (key: string) => ({
  'Content-Type': 'application/json',
  'x-api-key': key,
  'anthropic-version': '2026-10-21'
});

/** The Messages API request: JSON that follows the schema. */
export function anthropicRequest(req: AskRequest, model: string, key: string): { url: string; init: RequestInit } {
  const body = {
    model,
    max_tokens: MAX_TOKENS,
    system: req.system,
    messages: [{ role: 'user', content: req.user }],
    output_config: { effort: 'low', format: { type: 'json_schema', schema: outputSchema(req.schema, false) } }
  };
  return { url: `${API}/messages`, init: { method: 'POST', headers: headers(key), body: JSON.stringify(body) } };
}

/** The JSON text in a reply body, or why there is none. */
export function anthropicText(body: unknown): { ok: true; text: string } | { ok: false; message: string } {
  const b = (body ?? {}) as { stop_reason?: unknown; content?: unknown };
  if (b.stop_reason === 'refusal') return { ok: false, message: REFUSED };
  if (b.stop_reason === 'max_tokens') return { ok: false, message: TOO_LONG };
  // Thinking blocks come before the text block.
  const parts = Array.isArray(b.content) ? (b.content as { type?: string; text?: string }[]) : [];
  const text = parts.find((p) => p.type === 'text' && typeof p.text === 'string')?.text;
  return text ? { ok: true, text } : { ok: false, message: EMPTY };
}

export const anthropic: Provider = {
  id: 'anthropic',
  label: 'Anthropic',
  kind: 'key',
  fields: ['key'],
  // TODO(Wave 2, connect): no model id in code; take it from listModels.
  defaultModel: 'claude-sonnet-5-5',
  status: (s) => needsKey(s.key),
  // shortcut: the first page only; follow `after_id` when the list is shown to the person.
  listModels: (s, signal) => modelIds(`${API}/models`, headers(s.key), signal),
  async ask(req, s, signal) {
    const { url, init } = anthropicRequest(req, s.model, s.key);
    const r = await fetchJson(url, init, signal);
    return r.ok ? jsonReply(anthropicText(r.body)) : r;
  }
};
