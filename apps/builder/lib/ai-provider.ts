import { buildPrompt, isProvider, outputSchema, parseReply, type AiTask, type ProviderId } from './ai';
import type { Json } from './json-schema';

// Server side of the AI helper: one request to the provider the person chose, with their own key.
// The key is used for that request only. It is never stored, logged or put in a reply.

const URLS: Record<ProviderId, string> = {
  anthropic: 'https://api.anthropic.com/v1/messages',
  openai: 'https://api.openai.com/v1/responses'
};
export const TIMEOUT_MS = 120_000;
const MAX_TOKENS = 16_000;

export type AiResult = { ok: true; result: unknown } | { ok: false; status: number; message: string };
const fail = (status: number, message: string): AiResult => ({ ok: false, status, message });

/** The HTTP request for one provider. Both ask for JSON that follows `schema`. */
export function providerRequest(
  provider: ProviderId,
  model: string,
  key: string,
  prompt: { system: string; user: string; schema: Json }
): { url: string; init: RequestInit } {
  const json = { 'Content-Type': 'application/json' };
  const init =
    provider === 'anthropic'
      ? {
          headers: { ...json, 'x-api-key': key, 'anthropic-version': '2026-10-21' },
          body: {
            model,
            max_tokens: MAX_TOKENS,
            system: prompt.system,
            messages: [{ role: 'user', content: prompt.user }],
            output_config: {
              effort: 'low',
              format: { type: 'json_schema', schema: outputSchema(prompt.schema, false) }
            }
          }
        }
      : {
          headers: { ...json, Authorization: `Bearer ${key}` },
          body: {
            model,
            instructions: prompt.system,
            input: prompt.user,
            max_output_tokens: MAX_TOKENS,
            // OpenAI keeps responses by default; the helper has no use for a stored copy.
            store: false,
            text: {
              format: { type: 'json_schema', name: 'reply', strict: true, schema: outputSchema(prompt.schema, true) }
            }
          }
        };
  return {
    url: URLS[provider],
    init: { method: 'POST', headers: init.headers, body: JSON.stringify(init.body), cache: 'no-store' }
  };
}

type Part = { type?: string; text?: string };
const TOO_LONG = 'The AI reply was cut off because it was too long. Ask for a smaller change.';
const REFUSED = 'The AI declined this request.';

/** The JSON text in a provider's reply body, or why there is none. */
export function replyText(
  provider: ProviderId,
  body: unknown
): { ok: true; text: string } | { ok: false; message: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  let parts: Part[];
  if (provider === 'anthropic') {
    if (b.stop_reason === 'refusal') return { ok: false, message: REFUSED };
    if (b.stop_reason === 'max_tokens') return { ok: false, message: TOO_LONG };
    // Thinking blocks come before the text block.
    parts = Array.isArray(b.content) ? (b.content as Part[]) : [];
  } else {
    if (b.status === 'incomplete') return { ok: false, message: TOO_LONG };
    const items = Array.isArray(b.output) ? (b.output as { type?: string; content?: Part[] }[]) : [];
    parts = items.filter((i) => i.type === 'message').flatMap((i) => i.content ?? []);
    if (parts.some((p) => p.type === 'refusal')) return { ok: false, message: REFUSED };
  }
  const want = provider === 'anthropic' ? 'text' : 'output_text';
  const text = parts.find((p) => p.type === want && typeof p.text === 'string')?.text;
  return text ? { ok: true, text } : { ok: false, message: 'The AI reply was empty.' };
}

// Our own words for each failure: a provider's error text is not passed on.
const statusMessage = (status: number) =>
  status === 401 || status === 403
    ? 'The provider refused the API key. Check the key and that it may use this model.'
    : status === 429
      ? 'The provider says the rate or spending limit is reached. Wait a little, then try again.'
      : status >= 500
        ? 'The provider is busy or down. Try again in a moment.'
        : `The provider refused the request (HTTP ${status}). Check the model id.`;

/** Runs one task: builds the prompt, calls the provider once (no retry) and checks the reply. */
export async function runAi(input: {
  provider: unknown;
  model: unknown;
  key: string;
  task: AiTask;
}): Promise<AiResult> {
  const { provider, model, key, task } = input;
  if (!isProvider(provider)) return fail(400, 'Unknown provider');
  if (typeof model !== 'string' || !/^[\w.:-]{1,80}$/.test(model)) return fail(400, 'Enter a model id');
  // A header value must be plain printable text; this also stops a pasted line break.
  if (!/^[\x21-\x7e]{1,400}$/.test(key)) return fail(400, 'Enter your API key');
  const prompt = buildPrompt(task);
  if (!prompt.ok) return fail(400, prompt.message);

  const { url, init } = providerRequest(provider, model, key, prompt);
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (e) {
    return e instanceof Error && e.name === 'TimeoutError'
      ? fail(504, `The provider did not answer in ${TIMEOUT_MS / 1000} seconds. Try again.`)
      : fail(502, 'Could not reach the provider. Check your internet connection.');
  }
  if (!res.ok)
    return fail(
      res.status === 401 || res.status === 403 || res.status === 429 ? res.status : 502,
      statusMessage(res.status)
    );

  let text: ReturnType<typeof replyText>;
  try {
    text = replyText(provider, await res.json());
  } catch {
    return fail(502, 'The provider sent a reply that could not be read.');
  }
  if (!text.ok) return fail(502, text.message);
  let raw: unknown;
  try {
    raw = JSON.parse(text.text);
  } catch {
    return fail(502, 'The AI reply was not valid JSON.');
  }
  const parsed = parseReply(task, raw);
  return parsed.ok ? { ok: true, result: parsed.value } : fail(422, parsed.message);
}

const MAX_BYTES = 400_000;

/** The task in a request body, or null when the body is not one. */
function readTask(body: unknown): AiTask | null {
  const b = (body ?? {}) as { task?: unknown; payload?: Record<string, unknown> };
  const p = b.payload ?? {};
  if (b.task === 'cv' && typeof p.text === 'string') return { task: 'cv', payload: { text: p.text } };
  if (b.task === 'section' && typeof p.kind === 'string' && typeof p.instruction === 'string')
    return { task: 'section', payload: { kind: p.kind, content: p.content, instruction: p.instruction } };
  return null;
}

/** The body of POST /api/ai, after the local-only guard. The key comes in the `x-ai-key` header. */
export async function handleAi(req: Request): Promise<Response> {
  const send = (body: unknown, status = 200) =>
    Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  const text = await req.text();
  if (text.length > MAX_BYTES) return send({ error: 'Too large' }, 413);
  let body: { provider?: unknown; model?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return send({ error: 'Not valid JSON' }, 400);
  }
  const task = readTask(body);
  if (!task) return send({ error: 'Unknown task' }, 400);
  const r = await runAi({ provider: body.provider, model: body.model, key: req.headers.get('x-ai-key') ?? '', task });
  return r.ok ? send({ result: r.result }) : send({ error: r.message }, r.status);
}
