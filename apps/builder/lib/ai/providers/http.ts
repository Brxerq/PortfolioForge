import type { AskResult } from '../types';
import type { ModelList } from './types';

// What the providers that are HTTP APIs share: one request, and our own words for each failure.

type Fail = { ok: false; status: number; message: string };
const fail = (status: number, message: string): Fail => ({ ok: false, status, message });

// Our own words for each failure: a provider's error text is not passed on.
const statusMessage = (status: number) =>
  status === 401 || status === 403
    ? 'The provider refused the API key. Check the key and that it may use this model.'
    : status === 429
      ? 'The provider says the rate or spending limit is reached. Wait a little, then try again.'
      : status >= 500
        ? 'The provider is busy or down. Try again in a moment.'
        : `The provider refused the request (HTTP ${status}). Check the model id.`;

/** One request, no retry. The JSON body of a 2xx reply, or why there is none. */
export async function fetchJson(
  url: string,
  init: RequestInit,
  signal: AbortSignal
): Promise<{ ok: true; body: unknown } | Fail> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: 'no-store', signal });
  } catch {
    return fail(502, 'Could not reach the provider. Check your internet connection.');
  }
  if (!res.ok)
    return fail(
      res.status === 401 || res.status === 403 || res.status === 429 ? res.status : 502,
      statusMessage(res.status)
    );
  try {
    return { ok: true, body: await res.json() };
  } catch {
    return fail(502, 'The provider sent a reply that could not be read.');
  }
}

/** The JSON value in a reply's text. */
export function jsonReply(text: { ok: true; text: string } | { ok: false; message: string }): AskResult {
  if (!text.ok) return fail(502, text.message);
  try {
    return { ok: true, value: JSON.parse(text.text) };
  } catch {
    return fail(502, 'The AI reply was not valid JSON.');
  }
}

/** The ids in a `{ data: [{ id }] }` model list, the shape both APIs use. */
export async function modelIds(url: string, headers: Record<string, string>, signal: AbortSignal): Promise<ModelList> {
  const r = await fetchJson(url, { headers }, signal);
  if (!r.ok) return r;
  const data = (r.body as { data?: unknown })?.data;
  const models = (Array.isArray(data) ? data : [])
    .map((m: { id?: unknown }) => m?.id)
    .filter((id): id is string => typeof id === 'string');
  return { ok: true, models };
}

export const TOO_LONG = 'The AI reply was cut off because it was too long. Ask for a smaller change.';
export const REFUSED = 'The AI declined this request.';
export const EMPTY = 'The AI reply was empty.';
export const MAX_TOKENS = 16_000;
/** A header value must be plain printable text; this also stops a pasted line break. */
export const KEY_OK = /^[\x21-\x7e]{1,400}$/;
export const needsKey = (key: string) =>
  KEY_OK.test(key) ? { ready: true } : { ready: false, message: 'Add your API key first.' };
