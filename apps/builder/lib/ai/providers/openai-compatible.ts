import type { AskRequest } from '../types';
import {
  baseUrlOk,
  EMPTY,
  fetchJson,
  isLocalHttp,
  jsonPrompt,
  jsonReply,
  KEY_OK,
  modelIds,
  PICK_MODEL,
  REFUSED,
  TOO_LONG
} from './http';
import type { Provider } from './types';

// Any API that takes OpenAI's chat completions at `<base URL>/chat/completions` and lists models at
// `<base URL>/models` (`{ data: [{ id }] }`). JSON schema support differs from host to host and model to
// model, so the schema rides in the prompt; the reply is checked the same way either way.
// Presets, from each host's own docs:
// - OpenRouter: https://openrouter.ai/docs/api/reference/overview (base, Bearer key)
// - Groq: https://console.groq.com/docs/openai (base), https://console.groq.com/docs/api-reference (GET /models)
// - Mistral: https://docs.mistral.ai/api (chat completions at /v1), https://docs.mistral.ai/api/endpoint/models
// - Ollama: https://docs.ollama.com/api/openai-compatibility (base, /v1/models)
// - LM Studio: https://lmstudio.ai/docs/developer/openai-compat/models (/v1/models)
const PRESETS = [
  { label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1' },
  { label: 'Groq', baseUrl: 'https://api.groq.com/openai/v1' },
  { label: 'Mistral', baseUrl: 'https://api.mistral.ai/v1' },
  { label: 'Ollama (this computer)', baseUrl: 'http://localhost:11434/v1' },
  { label: 'LM Studio (this computer)', baseUrl: 'http://localhost:1234/v1' }
];

const base = (url: string) => url.replace(/\/+$/, '');
/** A model server on this computer may take no key; then no Authorization header is sent. */
const headers = (key: string): Record<string, string> => ({
  'Content-Type': 'application/json',
  ...(key ? { Authorization: `Bearer ${key}` } : {})
});

/** The chat completions request, to the base URL's host only. */
export function compatibleRequest(req: AskRequest, model: string, key: string, baseUrl: string) {
  const body = {
    model,
    messages: [
      { role: 'system', content: req.system },
      { role: 'user', content: jsonPrompt(req) }
    ]
  };
  return {
    url: `${base(baseUrl)}/chat/completions`,
    init: { method: 'POST', headers: headers(key), body: JSON.stringify(body) } as RequestInit
  };
}

/** The JSON text in a chat completions reply, or why there is none. */
export function compatibleText(body: unknown): { ok: true; text: string } | { ok: false; message: string } {
  const choice = ((body ?? {}) as { choices?: unknown }).choices;
  const first = (Array.isArray(choice) ? choice[0] : undefined) as
    { finish_reason?: unknown; message?: { content?: unknown; refusal?: unknown } } | undefined;
  if (first?.message?.refusal) return { ok: false, message: REFUSED };
  if (first?.finish_reason === 'length') return { ok: false, message: TOO_LONG };
  const content = first?.message?.content;
  // Some hosts send the content as parts: [{ type: 'text', text }].
  const text = Array.isArray(content)
    ? content
        .map((p) => ((p as { type?: unknown })?.type === 'text' ? String((p as { text?: unknown }).text ?? '') : ''))
        .join('')
    : content;
  return typeof text === 'string' && text ? { ok: true, text } : { ok: false, message: EMPTY };
}

const BAD_URL = 'Add a base URL first: an https:// address, or http://localhost for a model on this computer.';

export const openaiCompatible: Provider = {
  id: 'openai-compatible',
  label: 'OpenAI-compatible API',
  kind: 'key',
  fields: ['baseUrl', 'key'],
  presets: PRESETS,
  status(s) {
    if (!baseUrlOk(s.baseUrl)) return { ready: false, message: BAD_URL };
    if (s.key ? !KEY_OK.test(s.key) : !isLocalHttp(s.baseUrl))
      return { ready: false, message: 'Add your API key first.' };
    return s.model ? { ready: true } : { ready: false, message: PICK_MODEL };
  },
  async listModels(s, signal) {
    if (!baseUrlOk(s.baseUrl)) return { ok: false, message: BAD_URL };
    return modelIds(`${base(s.baseUrl)}/models`, headers(s.key), signal);
  },
  async ask(req, s, signal) {
    // Checked again here, not only when it was saved: the settings file may have been edited by hand.
    if (!baseUrlOk(s.baseUrl)) return { ok: false, status: 400, message: BAD_URL };
    const { url, init } = compatibleRequest(req, s.model, s.key, s.baseUrl);
    const r = await fetchJson(url, init, signal);
    return r.ok ? jsonReply(compatibleText(r.body)) : r;
  }
};
