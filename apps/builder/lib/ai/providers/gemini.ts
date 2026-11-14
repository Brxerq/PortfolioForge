import type { AskRequest } from '../types';
import { EMPTY, fetchJson, jsonPrompt, jsonReply, MAX_TOKENS, needsKey, pagedIds, REFUSED, TOO_LONG } from './http';
import type { Provider } from './types';

// Google's Gemini API. Sources (ai.google.dev now redirects to aistudio.google.com):
// - key in the `x-goog-api-key` header: https://aistudio.google.com/docs/api-key
// - models list, `pageSize` up to 1000, `pageToken`, `models[].name` "models/<id>", `supportedGenerationMethods`,
//   `nextPageToken`: https://aistudio.google.com/api-reference/models/list-models.md
// - generateContent, `systemInstruction`, `contents`, `generationConfig.responseMimeType`,
//   `candidates[].content.parts[].text`, `finishReason`, `promptFeedback.blockReason`:
//   https://aistudio.google.com/api-reference/generate-content/generate-content.md
// The docs disagree on the JSON schema field (`responseJsonSchema` / `responseSchema`), so the schema rides in
// the prompt with JSON output asked for; the reply is checked the same way either way.
const API = 'https://generativelanguage.googleapis.com/v1beta';
const headers = (key: string) => ({ 'Content-Type': 'application/json', 'x-goog-api-key': key });

/** The generateContent request: JSON output, the schema in the prompt. The model id is a path part, encoded. */
export function geminiRequest(req: AskRequest, model: string, key: string): { url: string; init: RequestInit } {
  const body = {
    systemInstruction: { parts: [{ text: req.system }] },
    contents: [{ role: 'user', parts: [{ text: jsonPrompt(req) }] }],
    generationConfig: { responseMimeType: 'application/json', maxOutputTokens: MAX_TOKENS }
  };
  return {
    url: `${API}/models/${encodeURIComponent(model)}:generateContent`,
    init: { method: 'POST', headers: headers(key), body: JSON.stringify(body) }
  };
}

/** The JSON text in a reply body, or why there is none. */
export function geminiText(body: unknown): { ok: true; text: string } | { ok: false; message: string } {
  const b = (body ?? {}) as { promptFeedback?: { blockReason?: unknown }; candidates?: unknown };
  if (b.promptFeedback?.blockReason) return { ok: false, message: REFUSED };
  const first = (Array.isArray(b.candidates) ? b.candidates[0] : undefined) as
    { finishReason?: string; content?: { parts?: { text?: unknown }[] } } | undefined;
  if (first?.finishReason === 'MAX_TOKENS') return { ok: false, message: TOO_LONG };
  if (first?.finishReason && !['STOP', 'FINISH_REASON_UNSPECIFIED'].includes(first.finishReason))
    return { ok: false, message: REFUSED };
  const text = (first?.content?.parts ?? []).map((p) => (typeof p.text === 'string' ? p.text : '')).join('');
  return text ? { ok: true, text } : { ok: false, message: EMPTY };
}

type Model = { name?: unknown; supportedGenerationMethods?: unknown };

export const gemini: Provider = {
  id: 'gemini',
  label: 'Google Gemini',
  kind: 'key',
  fields: ['key'],
  status: (s) => needsKey(s.key, s.model),
  listModels: (s, signal) =>
    pagedIds(`${API}/models?pageSize=1000`, headers(s.key), signal, (body) => {
      const b = (body ?? {}) as { models?: unknown; nextPageToken?: unknown };
      const ids = (Array.isArray(b.models) ? (b.models as Model[]) : [])
        // Only models that write text: not the embedding ones.
        .filter(
          (m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent')
        )
        .map((m) => (typeof m.name === 'string' ? m.name.replace(/^models\//, '') : ''))
        .filter(Boolean);
      const token = typeof b.nextPageToken === 'string' && b.nextPageToken ? b.nextPageToken : '';
      return { ids, next: token ? `${API}/models?pageSize=1000&pageToken=${encodeURIComponent(token)}` : undefined };
    }),
  async ask(req, s, signal) {
    const { url, init } = geminiRequest(req, s.model, s.key);
    const r = await fetchJson(url, init, signal);
    return r.ok ? jsonReply(geminiText(r.body)) : r;
  }
};
