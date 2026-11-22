import type { ThemeId } from '@portfolioforge/schema';
import { words as forge } from './forge/strings';
import { words as paper } from './paper/strings';
import { words as studio } from './studio/strings';
import { words as terminal } from './terminal/strings';

/** The page languages that have their own text: the keys of the engine's STRINGS (`strings.test.ts` checks it). */
export const WORD_LANGUAGES = ['en', 'ar', 'es', 'fr', 'de', 'pt', 'ru', 'ja', 'ko', 'zh-Hans', 'zh-Hant'] as const;
export type WordLanguage = (typeof WORD_LANGUAGES)[number];

/**
 * A theme's own fixed words (`<theme>/strings.ts`): one record per page language, each with every key of `en`.
 * Placeholders such as `{name}` are filled with `fill` from `shell-strings.ts`.
 */
export type ThemeWords<W extends Record<string, string> = Record<string, string>> = Record<WordLanguage, W>;

/** Every theme's own words. Add a theme: its `strings.ts` and one line here. */
export const THEME_WORDS: Partial<Record<ThemeId, ThemeWords>> = { terminal, forge, paper, studio };

/**
 * A theme's words in one language (a key of WORD_LANGUAGES; the engine picks it with the same fallback as the
 * rest of the page's text). A key missing in that language shows in English. A theme without words gets `{}`.
 */
export function themeWords(theme: ThemeId, language: string): Record<string, string> {
  const words = THEME_WORDS[theme];
  if (!words) return {};
  return { ...words.en, ...words[language as WordLanguage] };
}
