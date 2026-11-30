'use client';
import { useSyncExternalStore } from 'react';
import { demoConfig } from '@portfolioforge/demo-data';
import { serializeConfig, type AssetMeta, type Issue, type PortfolioConfig } from '@portfolioforge/schema';
import { check, pruneAssets } from './check';
import { loadFromSite } from './site-api';
import { edit, redo, start, undo, type History } from './history';

const CONFIG_KEY = 'pf-builder-config';
const HISTORY_KEY = 'pf-builder-history';
const SEEN_KEY = 'pf-builder-seen';
/** '1' while the saved draft is the same as the config in apps/site, so a reload knows without reading the site. */
const AT_SITE_KEY = 'pf-builder-at-site';
/** The look.mode the person picked themselves in this draft, so a theme switch keeps it (`switchTheme`). */
const PICKED_MODE_KEY = 'pf-builder-picked-mode';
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
  /** The draft in this browser could not be read, so the builder started without it. */
  restoreFailed: boolean;
  /**
   * What is known about the config saved in apps/site. `reading`: not yet read. `failed`: it could not be
   * read (`siteError` says why), so the draft may not be what is saved there. "Save to site" works only
   * with `ok`, so a site that was not read is never overwritten without the person saying so.
   */
  site: 'ok' | 'reading' | 'failed';
  siteError: string;
  /** Edits made while the site was first read were replaced by it; Undo brings them back. Shown until dismissed. */
  loadedOver: boolean;
  /** The config apps/site holds, serialized, when known; or the demo the builder started from, which loses nothing. */
  atSite?: string;
  /**
   * The look.mode the person set themselves (not a theme's own), while the draft still has it. The config cannot
   * tell a pick from a theme default, so it is kept here, next to the draft.
   */
  pickedMode?: Mode;
};

type Mode = PortfolioConfig['look']['mode'];
const MODES: readonly string[] = ['light', 'dark', 'system'];

/** True when leaving would lose edits that are not saved to apps/site (or not even saved in this browser). */
export const unsavedToSite = (snap: Snapshot) => snap.issues.length > 0 || serializeConfig(snap.valid) !== snap.atSite;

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
    restoreFailed: stored !== null && restored === null,
    // A usable draft in this browser is the person's own work: it is not replaced by what the site holds.
    // With none (or one that cannot be read) the builder shows the demo, so the site must be read first.
    site: restored === null ? 'reading' : 'ok',
    siteError: '',
    loadedOver: false,
    atSite: restored === null || read(localStorage, AT_SITE_KEY) === '1' ? serializeConfig(config) : undefined,
    pickedMode: pickedFor(restored, read(localStorage, PICKED_MODE_KEY))
  };
}

/** A saved pick counts only while the draft still has that mode (an older draft, or one changed elsewhere, has not). */
const pickedFor = (config: PortfolioConfig | null, mode: string | null | undefined): Mode | undefined =>
  config && mode && MODES.includes(mode) && config.look.mode === mode ? (mode as Mode) : undefined;

function createStore() {
  let snap = load();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let staged: PortfolioConfig['assets'] = {};
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const persist = () => {
    if (snap.issues.length) return;
    try {
      const text = serializeConfig(snap.valid);
      localStorage.setItem(CONFIG_KEY, text);
      snap = { ...snap, save: 'saved' };
      // Only a hint for the next reload: when it cannot be written, the draft above is still saved.
      try {
        if (text === snap.atSite) localStorage.setItem(AT_SITE_KEY, '1');
        else localStorage.removeItem(AT_SITE_KEY);
      } catch {
        // Without it the next reload reads the site to compare.
      }
    } catch (e) {
      snap = { ...snap, save: e instanceof DOMException && e.name === 'QuotaExceededError' ? 'full' : 'blocked' };
    }
    try {
      const { past, future } = snap.history;
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify({ past, future }));
    } catch {
      // Losing undo history after a reload is acceptable; the config itself is saved above.
    }
    try {
      if (snap.pickedMode) localStorage.setItem(PICKED_MODE_KEY, snap.pickedMode);
      else localStorage.removeItem(PICKED_MODE_KEY);
    } catch {
      // Without it a theme switch after a reload treats the mode as the theme's own.
    }
    emit();
  };

  const set = (history: History) => {
    if (history === snap.history) return;
    const { config, issues } = check(history.config);
    // An Undo (or any change) away from the picked mode ends the pick.
    const pickedMode = pickedFor(history.config, snap.pickedMode);
    snap = {
      ...snap,
      history,
      issues,
      valid: config ?? snap.valid,
      save: issues.length ? 'invalid' : 'pending',
      pickedMode
    };
    clearTimeout(timer);
    if (!issues.length) timer = setTimeout(persist, SAVE_DELAY_MS);
    emit();
  };

  // A reload or a closed tab within SAVE_DELAY_MS of an edit would lose it: write the waiting save now. The same
  // when this tab loses focus, so another tab the person turns to has this edit before they type there.
  const flush = () => {
    if (snap.save !== 'pending') return;
    clearTimeout(timer);
    persist();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flush);
    window.addEventListener('blur', flush);
  }

  // Another tab of the builder saved its draft: take it, so this tab never writes over it with an older one, and
  // a Save to site here does not delete the pictures that tab uploaded. One Undo step brings this tab's back.
  if (typeof window !== 'undefined')
    window.addEventListener('storage', (e) => {
      if (e.key !== CONFIG_KEY || e.newValue === null) return;
      const theirs = check(json(e.newValue)).config;
      if (!theirs || e.newValue === serializeConfig(snap.history.config)) return;
      const atSite = read(localStorage, AT_SITE_KEY) === '1' ? e.newValue : snap.atSite;
      snap = { ...snap, atSite, pickedMode: pickedFor(theirs, read(localStorage, PICKED_MODE_KEY)) };
      set(edit(snap.history, 'other-tab', theirs, Date.now()));
    });

  // A draft without the at-site mark (an older builder, or the mark could not be written): read the site only to
  // compare, so leaving warns only when the draft differs from it. The draft itself stays as it is.
  if (snap.site === 'ok' && snap.atSite === undefined) {
    void loadFromSite().then((r) => {
      if (snap.atSite !== undefined || (!r.ok && !r.none)) return;
      // No saved site: as at a first start, the demo is what leaving would not lose.
      snap = { ...snap, atSite: serializeConfig(r.ok ? r.config : demoConfig) };
      emit();
    });
  }

  // With no draft in this browser, start from what is saved in apps/site, so a first Save cannot overwrite it with the demo.
  if (snap.site === 'reading') {
    const first = snap.history.config;
    void loadFromSite().then((r) => {
      if (!r.ok) {
        // No saved site: the demo is the right start. Any other failure: the site may hold a page, so
        // saving stays off until it is read or the person allows it.
        snap = r.none ? { ...snap, site: 'ok' } : { ...snap, site: 'failed', siteError: r.message };
        return emit();
      }
      // A site that still has the demo person keeps the welcome wizard; any other profile is already someone's
      // page. Not the whole file: the shipped site adds sample sections on top of demoConfig.
      const isDemo = JSON.stringify(r.config.profile) === JSON.stringify(demoConfig.profile);
      snap = { ...snap, site: 'ok', firstRun: snap.firstRun && isDemo, atSite: serializeConfig(r.config) };
      if (snap.history.config === first && !snap.history.past.length)
        snap = { ...snap, history: start(r.config), valid: r.config };
      // Edited while the read ran: the saved site still wins (those edits started from the demo), the notice
      // says so, and Undo brings them back.
      else {
        snap = { ...snap, pickedMode: undefined };
        set(edit(snap.history, 'load-site', r.config, Date.now()));
        snap = { ...snap, loadedOver: true };
      }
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
      // A mode set by any edit but a theme switch is the person's own; the draft read from the site has none.
      if (key === 'load-site') snap = { ...snap, pickedMode: undefined };
      else if (!key.startsWith('theme:') && withAssets.look.mode !== snap.history.config.look.mode)
        snap = { ...snap, pickedMode: withAssets.look.mode };
      set(edit(snap.history, key, withAssets, Date.now()));
    },
    stage: (id: string, meta: AssetMeta) => {
      staged = { ...staged, [id]: meta };
    },
    /** The site was read by hand (`config`: what it holds), or the person chose to save over a site that cannot be read. */
    siteKnown: (config?: PortfolioConfig) => {
      snap = { ...snap, site: 'ok', siteError: '', ...(config ? { atSite: serializeConfig(config) } : {}) };
      emit();
    },
    dismissLoadedOver: () => {
      snap = { ...snap, loadedOver: false };
      emit();
    },
    /**
     * After "Save to site": the save dropped the uploads `sent` listed but did not use, and deleted their
     * files. Drop them from the draft too, so the picture picker stops offering them. Not an Undo step,
     * and edits made while the save ran stay.
     */
    saved: (sent: PortfolioConfig, kept: PortfolioConfig) => {
      snap = { ...snap, atSite: serializeConfig(kept) };
      const config = snap.history.config;
      const used = pruneAssets(config).assets;
      // The save deleted every upload the saved page does not use, also ones only an Undo or Redo step shows.
      const { past, future } = snap.history;
      const seen = new Set([sent, config, ...past, ...future].flatMap((c) => Object.keys(c.assets)));
      const gone = [...seen].filter((id) => !(id in kept.assets) && !(id in used));
      if (!gone.length) return persist();
      const strip = (c: PortfolioConfig): PortfolioConfig => ({
        ...c,
        assets: Object.fromEntries(Object.entries(c.assets).filter(([id]) => !gone.includes(id)))
      });
      const next = strip(config);
      // Undo and Redo must not bring a deleted file back: steps that still show one are dropped.
      const keep = (list: PortfolioConfig[]) => list.map(strip).filter((c) => check(c).config !== null);
      const history = { ...snap.history, config: next, past: keep(past), future: keep(future) };
      // The parsed config, as everywhere else, so it compares with what the site holds.
      const { config: parsed, issues } = check(next);
      snap = { ...snap, history, issues, valid: parsed ?? snap.valid };
      if (issues.length) emit();
      else persist();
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
