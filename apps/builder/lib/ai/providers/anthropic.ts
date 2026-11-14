import { outputSchema } from '../schema';
import type { AskRequest } from '../types';
import { dataIds, EMPTY, fetchJson, jsonReply, MAX_TOKENS, needsKey, pagedIds, REFUSED, TOO_LONG } from './http';
import type { Provider } from './types';

// Sources: https://platform.claude.com/docs/en/api/models/list (paging: limit up to 1000, after_id, has_more,
// last_id), https://platform.claude.com/docs/en/build-with-claude/structured-outputs (output_config.format).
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
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: outputSchema(req.schema, false) } }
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
  status: (s) => needsKey(s.key, s.model),
  listModels: (s, signal) =>
    pagedIds(`${API}/models?limit=1000`, headers(s.key), signal, (body) => {
      const b = (body ?? {}) as { has_more?: unknown; last_id?: unknown };
      const last = b.has_more === true && typeof b.last_id === 'string' ? b.last_id : '';
      return {
        ids: dataIds(body),
        next: last ? `${API}/models?limit=1000&after_id=${encodeURIComponent(last)}` : undefined
      };
    }),
  async ask(req, s, signal) {
    const { url, init } = anthropicRequest(req, s.model, s.key);
    const r = await fetchJson(url, init, signal);
    return r.ok ? jsonReply(anthropicText(r.body)) : r;
  }
};
