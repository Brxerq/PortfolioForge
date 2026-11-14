import type { ThemeWords } from '../theme-words';

/**
 * Terminal's own fixed words, in English. Add a key here and the same key in every language below (the type and
 * `themes.test.ts` check it). The shell reads them as `ShellProps.words`, a layout as `ctx.words`, both already in
 * the page's language: `const w = props.words as Words`.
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
