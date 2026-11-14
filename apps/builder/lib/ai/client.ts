'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { PublicSettings, SettingsPatch } from '../settings';
import type { Ask } from './types';

// The browser side of the AI helper. It knows the settings without the keys, and it sends a key once, in
// the save that stores it in the local settings file. Nothing here writes a key to browser storage.

const FAIL = 'The builder could not be reached. Run it on your own computer with pnpm dev:builder.';
/** The builder answered, but not with JSON: a refusal by the local-only guard, or a crash. */
const unreadable = (status: number) =>
  status === 403
    ? 'The builder refused this page. Open the builder at its own address (http://localhost:…) on this computer.'
    : `The builder sent a reply that could not be read (HTTP ${status}). Look at the terminal that runs it.`;

/** One call to a builder route: its JSON body, or our own words for why there is none. */
async function route<T>(
  url: string,
  init: RequestInit
): Promise<{ ok: true; status: number; body: T } | { ok: false; message: string; aborted?: boolean }> {
  let res: Response;
  try {
    res = await fetch(url, { cache: 'no-store', ...init });
  } catch {
    return init.signal?.aborted ? { ok: false, message: 'Cancelled', aborted: true } : { ok: false, message: FAIL };
  }
  try {
    return { ok: true, status: res.status, body: (await res.json()) as T };
  } catch {
    return init.signal?.aborted
      ? { ok: false, message: 'Cancelled', aborted: true }
      : { ok: false, message: unreadable(res.status) };
  }
}

type State = { settings: PublicSettings | null; error: string };
let state: State = { settings: null, error: '' };
let asked = false;
const listeners = new Set<() => void>();
const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

async function call(init: RequestInit = {}): Promise<string | undefined> {
  const r = await route<PublicSettings & { error?: string }>('/api/settings', init);
  const error = !r.ok ? r.message : r.status >= 400 ? (r.body.error ?? unreadable(r.status)) : '';
  if (error || !r.ok) {
    set({ ...state, error });
    return error;
  }
  set({ settings: r.body, error: '' });
}

/** Saves a change to the local settings file. Returns the reason when it is refused. */
export const saveAiSettings = (patch: SettingsPatch) =>
  call({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });

const subscribe = (l: () => void) => {
  listeners.add(l);
  // Read from this computer's builder on first use; this is not a request to the internet.
  if (!asked) {
    asked = true;
    void call();
  }
  return () => void listeners.delete(l);
};
const get = () => state;

/** The settings without the keys (null until they are read), shared by every place that shows them. */
export function useAiSettings() {
  return useSyncExternalStore(subscribe, get, get);
}

/**
 * Sends requests through the builder's own route, to the provider and model the screen shows. Called only
 * from a button press. The key is not here: the route reads it from the settings file.
 */
export const askServer =
  (s: Pick<PublicSettings, 'provider' | 'model'>): Ask =>
  async (request, signal) => {
    const r = await route<{ result?: unknown; error?: string }>('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: s.provider, model: s.model, ...request }),
      signal
    });
    if (!r.ok)
      return r.aborted ? { ok: false, message: 'Cancelled', cancelled: true } : { ok: false, message: r.message };
    return r.status < 400
      ? { ok: true, value: r.body.result }
      : { ok: false, message: r.body.error ?? unreadable(r.status), status: r.status };
  };

/** The model ids the provider offers, from the builder's route. Called from a button press only. */
export async function listModels(
  provider: string,
  refresh: boolean
): Promise<{ ok: true; models: string[] } | { ok: false; message: string }> {
  const r = await route<{ models?: string[]; error?: string }>('/api/ai/models', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider, ...(refresh ? { refresh: true } : {}) })
  });
  if (!r.ok) return r;
  return r.status < 400 && Array.isArray(r.body.models)
    ? { ok: true, models: r.body.models }
    : { ok: false, message: r.body.error ?? unreadable(r.status) };
}

/** Where older versions kept the provider, the model and the key. */
export const OLD_KEY = 'pf-builder-ai';

/** A key an older version left in this browser's storage, with its provider and model. */
export function oldStoredKey(): { provider?: string; model?: string; key: string } | null {
  try {
    const saved = JSON.parse(localStorage.getItem(OLD_KEY) ?? 'null') as Record<string, unknown> | null;
    if (saved && typeof saved.key === 'string' && saved.key)
      return {
        provider: typeof saved.provider === 'string' ? saved.provider : undefined,
        model: typeof saved.model === 'string' ? saved.model : undefined,
        key: saved.key
      };
    // An entry without a key has nothing worth moving.
    if (saved) localStorage.removeItem(OLD_KEY);
  } catch {
    // No storage or a broken entry: nothing to move.
  }
  return null;
}

export function forgetOldKey() {
  try {
    localStorage.removeItem(OLD_KEY);
  } catch {
    // No storage: nothing is kept there.
  }
}

/**
 * Whole seconds since `busy` turned on, or since `restart` last changed (a retry starts its own wait); 0 while it
 * is off. For the wait shown beside a send button.
 */
export function useSeconds(busy: boolean, restart?: unknown) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    setSeconds(0);
    if (!busy) return;
    const start = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [busy, restart]);
  return seconds;
}
