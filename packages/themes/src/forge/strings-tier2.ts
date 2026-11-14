import type { ThemeWords } from '../theme-words';

/**
 * Midnight's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {};

export const tier2: ThemeWords<typeof en> = {
  en,
  ur: {},
  ar: {},
  es: {},
  fr: {},
  de: {},
  'zh-Hans': {},
  'zh-Hant': {}
};
