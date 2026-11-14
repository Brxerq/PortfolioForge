import type { ThemeWords } from '../theme-words';
import { tier2 } from './strings-tier2';

/**
 * Terminal's own fixed words, in English. Add a key here and the same key in every language below (the type and
 * `theme-words.test.ts` check it). The shell reads them as `ShellProps.words`, a layout as `ctx.words`, both already
 * in the page's language: `props.words as Words`. A layout imports the type from `@portfolioforge/themes/words/terminal`.
 */
const en = { ...tier2.en };

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ur: { ...tier2.ur },
  ar: { ...tier2.ar },
  es: { ...tier2.es },
  fr: { ...tier2.fr },
  de: { ...tier2.de },
  'zh-Hans': { ...tier2['zh-Hans'] },
  'zh-Hant': { ...tier2['zh-Hant'] }
};
