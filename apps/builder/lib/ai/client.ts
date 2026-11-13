'use client';
import { useSyncExternalStore } from 'react';
import type { PublicSettings, SettingsPatch } from '../settings';
import type { Ask } from './types';

// The browser side of the AI helper. It knows the settings without the keys, and it sends a key once, in
// the save that stores it in the local settings file. Nothing here writes a key to browser storage.

const FAIL = 'The builder could not be reached. Run it on your own computer with pnpm dev:builder.';

type State = { settings: PublicSettings | null; error: string };
let state: State = { settings: null, error: '' };
let asked = false;
const listeners = new Set<() => void>();
const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

async function call(init?: RequestInit): Promise<string | undefined> {
  try {
    const res = await fetch('/api/settings', { cache: 'no-store', ...init });
    const body = (await res.json()) as PublicSettings & { error?: string };
    if (!res.ok) {
      set({ ...state, error: body.error ?? FAIL });
      return state.error;
    }
    set({ settings: body, error: '' });
  } catch {
    set({ ...state, error: FAIL });
    return FAIL;
  }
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
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: s.provider, model: s.model, ...request }),
        signal
      });
      const body = (await res.json()) as { result?: unknown; error?: string };
      return res.ok ? { ok: true, value: body.result } : { ok: false, message: body.error ?? FAIL, status: res.status };
    } catch {
      return signal?.aborted ? { ok: false, message: 'Cancelled', cancelled: true } : { ok: false, message: FAIL };
    }
  };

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
