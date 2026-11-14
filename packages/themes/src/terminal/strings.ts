import type { ThemeWords } from '../theme-words';

/**
 * Terminal's own fixed words, in English. Add a key here and the same key in every language below (the type and
 * `theme-words.test.ts` check it). The shell reads them as `ShellProps.words`, a layout as `ctx.words`, both already
 * in the page's language: `props.words as Words`. A layout imports the type from `@portfolioforge/themes/words/terminal`.
 */
const en = {};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ur: {},
  ar: {},
  es: {},
  fr: {},
  de: {},
  'zh-Hans': {},
  'zh-Hant': {}
};
