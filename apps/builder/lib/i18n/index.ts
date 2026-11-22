import { useSyncExternalStore } from 'react';
import { dirFor, langKey } from '@portfolioforge/engine';
import { ar } from './ar';
import { de } from './de';
import { en, type Messages } from './en';
import { es } from './es';
import { fr } from './fr';
import { ja } from './ja';
import { ko } from './ko';
import { pt } from './pt';
import { ru } from './ru';
import { BUILDER_LANG_KEY } from './script';
import { zhHans } from './zh-Hans';
import { zhHant } from './zh-Hant';

export type { Messages };

export { BUILDER_LANG_KEY };

/** Each shipped language under its own name, as the switch lists it; `code` is the phone bar's short mark (else the id). */
export const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'ar', name: 'العربية' },
  { id: 'es', name: 'Español' },
  { id: 'fr', name: 'Français' },
  { id: 'de', name: 'Deutsch' },
  { id: 'pt', name: 'Português' },
  { id: 'ru', name: 'Русский' },
  { id: 'ja', name: '日本語' },
  { id: 'ko', name: '한국어' },
  { id: 'zh-Hans', name: '简体中文', code: '简' },
  { id: 'zh-Hant', name: '繁體中文', code: '繁' }
] as const;
export type Lang = (typeof LANGUAGES)[number]['id'];
export const MESSAGES: Record<Lang, Messages> = {
  en,
  ar,
  es,
  fr,
  de,
  pt,
  ru,
  ja,
  ko,
  'zh-Hans': zhHans,
  'zh-Hant': zhHant
};

const shipped = (l: string | null | undefined): l is Lang => !!l && Object.hasOwn(MESSAGES, l);

/** The saved language if shipped, else the first browser language shipped (`es-MX` is `es`, `zh-TW` is `zh-Hant`), else English. */
export function pickLang(saved: string | null, browser: readonly string[]): Lang {
  if (shipped(saved)) return saved;
  return browser.map(langKey).find(shipped) ?? 'en';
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
/** The language now, outside a component; a component calling it also calls `useT`. */
export const langNow = (): Lang => get();
/** The text now, outside a component (form labels); a component calling it also calls `useT`. */
export const messagesNow = () => MESSAGES[get()];

const leaves = (o: object): string[] =>
  Object.values(o).flatMap((v) => (typeof v === 'object' ? leaves(v as object) : [String(v)]));

/**
 * True when `text` is one of the builder's own messages (its words before the first `{mark}`), not an English
 * message from a check, the server or a provider (components/said.tsx marks those lang="en").
 */
export function ownText(m: Messages, text: string) {
  return leaves(m).some((v) => {
    const head = v.split('{')[0]!;
    // An English message never starts with non-Latin letters, so two are enough there (Chinese heads are short).
    const min = /[\u0370-\uffff]/.test(head) ? 2 : 6;
    return v === text || (head.length >= min && text.startsWith(head));
  });
}

/** Fills `{name}` marks: fill('Step {at}', { at: 2 }). */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
