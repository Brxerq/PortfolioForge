import { useSyncExternalStore } from 'react';
import { dirFor } from '@portfolioforge/engine';
import { ar } from './ar';
import { de } from './de';
import { en, type Messages } from './en';
import { es } from './es';
import { fr } from './fr';
import { ur } from './ur';

export type { Messages };

/** The builder's own language is kept in this browser only: not in the config, not in the settings file. */
export const BUILDER_LANG_KEY = 'pf-builder-lang';

/** Each shipped language under its own name, as the switch lists it. */
export const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'ur', name: 'اردو' },
  { id: 'ar', name: 'العربية' },
  { id: 'es', name: 'Español' },
  { id: 'fr', name: 'Français' },
  { id: 'de', name: 'Deutsch' }
] as const;
export type Lang = (typeof LANGUAGES)[number]['id'];
export const MESSAGES: Record<Lang, Messages> = { en, ur, ar, es, fr, de };

const shipped = (l: string | null | undefined): l is Lang => !!l && l in MESSAGES;

/** The saved language if shipped, else the first browser language shipped (`es-MX` is `es`), else English. */
export function pickLang(saved: string | null, browser: readonly string[]): Lang {
  if (shipped(saved)) return saved;
  return browser.map((b) => b.split('-')[0]!.toLowerCase()).find(shipped) ?? 'en';
}

let current: Lang | undefined;
const listeners = new Set<() => void>();

function applyToPage(lang: Lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = dirFor(lang);
}

function get(): Lang {
  if (current) return current;
  if (typeof window === 'undefined') return 'en';
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(BUILDER_LANG_KEY);
  } catch {
    // Without storage the builder follows the browser.
  }
  current = pickLang(saved, navigator.languages ?? [navigator.language]);
  applyToPage(current);
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem(BUILDER_LANG_KEY, lang);
  } catch {
    // Without storage the choice lasts until reload.
  }
  applyToPage(lang);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The builder language. The server and the first paint use English, then the saved one. */
export const useLang = () => useSyncExternalStore(subscribe, get, () => 'en' as Lang);
/** The builder's text in its language. Call it in each component that draws text, so a switch redraws it. */
export const useT = () => MESSAGES[useLang()];
/** The text now, outside a component (form labels); a component calling it also calls `useT`. */
export const messagesNow = () => MESSAGES[get()];

/** Fills `{name}` marks: fill('Step {at}', { at: 2 }). */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
