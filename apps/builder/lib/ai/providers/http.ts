import type { AskRequest, AskResult } from '../types';
import type { ModelList } from './types';

// What the providers that are HTTP APIs share: one request, and our own words for each failure.

type Fail = { ok: false; status: number; message: string };
const fail = (status: number, message: string): Fail => ({ ok: false, status, message });

/** This computer, as `URL` writes the host name. */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

const parse = (url: string) => {
  try {
    return new URL(url);
  } catch {
    return null;
  }
};

/** A model server on this computer, reached over plain http. */
export const isLocalHttp = (url: string) => {
  const u = parse(url);
  return u?.protocol === 'http:' && LOCAL_HOSTS.has(u.hostname);
};

/** A base URL the key may go to: `https://`, or `http://localhost` / `127.0.0.1` / `[::1]` for a model on this computer. */
export function baseUrlOk(url: string): boolean {
  const u = parse(url);
  if (!u || url.length > 300 || /\s/.test(url) || u.username || u.password || !u.hostname) return false;
  return u.protocol === 'https:' || isLocalHttp(url);
}

const isLocal = (url: string) => LOCAL_HOSTS.has(parse(url)?.hostname ?? '');

/** Why a request is refused, in our own words: a provider's error text is not passed on. */
function statusMessage(status: number, what: 'ask' | 'list') {
  if (status === 401 || status === 403)
    return 'The provider refused the API key. Check the key, and that it may use this model.';
  if (status === 429) return 'The provider says the rate or spending limit is reached. Wait a little, then try again.';
  if (status >= 500) return 'The provider is busy or down. Try again in a moment.';
  if (what === 'list')
    return status === 404
      ? 'There is no model list at this address. Check the base URL.'
      : `The provider refused the model list (HTTP ${status}). Check the base URL, or type a model id.`;
  return status === 404
    ? 'The provider does not know this model, or the base URL is wrong. Pick another model.'
    : `The provider refused the request (HTTP ${status}). This model may not take this kind of request: pick another one.`;
}

/**
 * One request, no retry. The JSON body of a 2xx reply, or why there is none. A redirect is refused, so the
 * key goes only to the host of `url`.
 */
export async function fetchJson(
  url: string,
  init: RequestInit,
  signal: AbortSignal,
  what: 'ask' | 'list' = 'ask'
): Promise<{ ok: true; body: unknown } | Fail> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: 'no-store', redirect: 'manual', signal });
  } catch {
    if (signal.aborted) return fail(499, 'Stopped.');
    const host = parse(url)?.host || 'the provider';
    return fail(
      502,
      isLocal(url)
        ? `Nothing answers at ${host}. Start the model server on this computer, then try again.`
        : `Could not reach ${host}. Check your internet connection.`
    );
  }
  if (res.status >= 300 && res.status < 400)
    return fail(
      502,
      'The provider sent the request on to another address. Nothing was sent there: check the base URL.'
    );
  if (!res.ok)
    return fail(
      res.status === 401 || res.status === 403 || res.status === 429 ? res.status : 502,
      statusMessage(res.status, what)
    );
  try {
    return { ok: true, body: await res.json() };
  } catch {
    return fail(502, 'The provider sent a reply that could not be read.');
  }
}

/**
 * The JSON value in a reply's text. Not every model sends bare JSON: a `<think>` block, a ```json fence (any
 * case) or a line of prose around it is allowed. Each reading is tried in turn, the text as it is first, so a
 * fence inside a JSON string never wins over the whole value.
 */
export function jsonReply(text: { ok: true; text: string } | { ok: false; message: string }): AskResult {
  if (!text.ok) return fail(502, text.message);
  const bare = text.text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(bare)?.[1];
  const [from, to] = [bare.indexOf('{'), bare.lastIndexOf('}')];
  for (const candidate of [text.text, bare, fenced, from >= 0 && to > from ? bare.slice(from, to + 1) : undefined]) {
    if (candidate === undefined) continue;
    try {
      return { ok: true, value: JSON.parse(candidate) };
    } catch {
      // The next reading.
    }
  }
  return fail(502, 'The AI reply was not valid JSON.');
}

/** The user text, for a provider without a JSON schema mode: the schema rides in the prompt. */
export const jsonPrompt = (req: AskRequest) =>
  `${req.user}\n\nReply with one JSON value only, and no other text, that follows this JSON Schema:\n${JSON.stringify(req.schema)}`;

const MAX_PAGES = 20;

/**
 * Every page of a model list. `page(body)` gives the ids on a page and the URL of the next one. Stops after
 * 20 pages.
 */
export async function pagedIds(
  first: string,
  headers: Record<string, string>,
  signal: AbortSignal,
  page: (body: unknown) => { ids: string[]; next?: string }
): Promise<ModelList> {
  const models: string[] = [];
  let url: string | undefined = first;
  for (let n = 0; url && n < MAX_PAGES; n++) {
    const r = await fetchJson(url, { headers }, signal, 'list');
    if (!r.ok) return r;
    const p = page(r.body);
    models.push(...p.ids);
    url = p.next;
  }
  return { ok: true, models: [...new Set(models)] };
}

/** The ids in a `{ data: [{ id }] }` list, the shape OpenAI and the APIs like it use. */
export const dataIds = (body: unknown) => {
  const data = (body as { data?: unknown })?.data;
  return (Array.isArray(data) ? data : [])
    .map((m: { id?: unknown }) => m?.id)
    .filter((id): id is string => typeof id === 'string');
};

/** A one-page `{ data: [{ id }] }` model list. */
export const modelIds = (url: string, headers: Record<string, string>, signal: AbortSignal) =>
  pagedIds(url, headers, signal, (body) => ({ ids: dataIds(body) }));

export const TOO_LONG = 'The AI reply was cut off because it was too long. Ask for a smaller change.';
export const REFUSED = 'The AI declined this request.';
export const EMPTY = 'The AI reply was empty.';
export const MAX_TOKENS = 16_000;
/** A header value must be plain printable text; this also stops a pasted line break. */
export const KEY_OK = /^[\x21-\x7e]{1,400}$/;
export const PICK_MODEL = 'Pick a model: press List models, or type a model id.';

/** Ready when the key is there; then when a model is picked. */
export const needsKey = (key: string, model: string) =>
  !KEY_OK.test(key)
    ? { ready: false, message: 'Add your API key first.' }
    : model
      ? { ready: true }
      : { ready: false, message: PICK_MODEL };
