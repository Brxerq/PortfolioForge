'use client';
import { useSyncExternalStore } from 'react';
import { demoConfig } from '@portfolioforge/demo-data';
import { serializeConfig, type AssetMeta, type Issue, type PortfolioConfig } from '@portfolioforge/schema';
import { check } from './check';
import { loadFromSite } from './site-api';
import { edit, redo, start, undo, type History } from './history';

const CONFIG_KEY = 'pf-builder-config';
const HISTORY_KEY = 'pf-builder-history';
const SEEN_KEY = 'pf-builder-seen';
const SAVE_DELAY_MS = 300;

/** saved: on disk. pending: about to save. invalid: not saved until problems are fixed. full/blocked: storage failed. */
export type SaveState = 'saved' | 'pending' | 'invalid' | 'full' | 'blocked';

export type Snapshot = {
  history: History;
  issues: Issue[];
  /** The newest config without problems. The preview shows this one. */
  valid: PortfolioConfig;
  save: SaveState;
  firstRun: boolean;
  /** The saved config could not be read, so the builder started from the demo. */
  restoreFailed: boolean;
};

const read = (storage: Storage, key: string) => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const json = (text: string | null): unknown => {
  try {
    return text === null ? undefined : JSON.parse(text);
  } catch {
    return undefined;
  }
};

function load(): Snapshot {
  const stored = read(localStorage, CONFIG_KEY);
  const restored = stored === null ? null : check(json(stored)).config;
  const config = restored ?? demoConfig;
  const session = json(read(sessionStorage, HISTORY_KEY)) as { past?: unknown[]; future?: unknown[] } | undefined;
  const keep = (list: unknown) =>
    (Array.isArray(list) ? list : []).map((c) => check(c).config).filter((c): c is PortfolioConfig => c !== null);
  return {
    history: { ...start(config), past: keep(session?.past), future: keep(session?.future) },
    issues: [],
    valid: config,
    save: 'saved',
    firstRun: stored === null && read(localStorage, SEEN_KEY) === null,
    restoreFailed: stored !== null && restored === null
  };
}

function createStore() {
  let snap = load();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let staged: PortfolioConfig['assets'] = {};
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const persist = () => {
    if (snap.issues.length) return;
    try {
      localStorage.setItem(CONFIG_KEY, serializeConfig(snap.valid));
      snap = { ...snap, save: 'saved' };
    } catch (e) {
      snap = { ...snap, save: e instanceof DOMException && e.name === 'QuotaExceededError' ? 'full' : 'blocked' };
    }
    try {
      const { past, future } = snap.history;
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify({ past, future }));
    } catch {
      // Losing undo history after a reload is acceptable; the config itself is saved above.
    }
    emit();
  };

  const set = (history: History) => {
    if (history === snap.history) return;
    const { config, issues } = check(history.config);
    snap = { ...snap, history, issues, valid: config ?? snap.valid, save: issues.length ? 'invalid' : 'pending' };
    clearTimeout(timer);
    if (!issues.length) timer = setTimeout(persist, SAVE_DELAY_MS);
    emit();
  };

  // With no draft in this browser, start from what is saved in apps/site, so a first Save cannot overwrite it with the demo.
  if (read(localStorage, CONFIG_KEY) === null) {
    const first = snap.history.config;
    void loadFromSite().then((r) => {
      if (!r.ok || snap.history.config !== first || snap.history.past.length) return;
      // A site that is still the shipped demo keeps the welcome wizard; anything else is already someone's page.
      const isDemo = serializeConfig(r.config) === serializeConfig(demoConfig);
      snap = { ...snap, history: start(r.config), valid: r.config, firstRun: snap.firstRun && isDemo };
      emit();
    });
  }

  return {
    subscribe: (l: () => void) => (listeners.add(l), () => void listeners.delete(l)),
    get: () => snap,
    change: (key: string, update: (c: PortfolioConfig) => PortfolioConfig) => {
      const next = update(snap.history.config);
      // Assets staged by an upload join the same step as the field that uses them, so one Undo removes both.
      const withAssets = Object.keys(staged).length ? { ...next, assets: { ...next.assets, ...staged } } : next;
      staged = {};
      set(edit(snap.history, key, withAssets, Date.now()));
    },
    stage: (id: string, meta: AssetMeta) => {
      staged = { ...staged, [id]: meta };
    },
    undo: () => set(undo(snap.history)),
    redo: () => set(redo(snap.history)),
    markSeen: () => {
      try {
        localStorage.setItem(SEEN_KEY, '1');
      } catch {
        // Without storage the wizard simply shows again next time.
      }
      snap = { ...snap, firstRun: false };
      emit();
    }
  };
}

export type Store = ReturnType<typeof createStore>;
let store: Store | undefined;
/** Created on first use in the browser, since it reads storage. */
export const getStore = () => (store ??= createStore());

export function useBuilder() {
  const s = getStore();
  return [useSyncExternalStore(s.subscribe, s.get, s.get), s] as const;
}
