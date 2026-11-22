import type { SectionKind, ThemeId } from '@portfolioforge/schema';
import { GAME_EN, SECTION_EN, SHELL_EN, themeWords } from '@portfolioforge/themes';
import { ar } from './strings/ar';
import { de } from './strings/de';
import { es } from './strings/es';
import { fr } from './strings/fr';
import { ja } from './strings/ja';
import { ko } from './strings/ko';
import { pt } from './strings/pt';
import { ru } from './strings/ru';
import { zhHans } from './strings/zh-Hans';
import { zhHant } from './strings/zh-Hant';

/**
 * Every fixed string the generated site shows. Add a language: a file in `./strings` with the same shape as `en`,
 * and a key in STRINGS. The visitor-facing content itself (name, bio, ...) comes from the config.
 */
const en = {
  avatarAlt: (name: string) => `Portrait of ${name}`,
  /**
   * A section's heading, and its name in the nav and the menus, when it has no title of its own. A kind with none here uses its
   * English label, so a new kind (`pnpm new:section`) works before it is translated.
   */
  sections: {
    hero: 'Hero',
    about: 'Overview',
    socials: 'Social links',
    experience: 'Experience',
    projects: 'Projects',
    skills: 'Skills',
    education: 'Education',
    activity: 'Activity',
    testimonials: 'Testimonials',
    clients: 'Clients',
    'open-source': 'Open source',
    showcase: 'Showcase',
    writing: 'Writing',
    services: 'Services',
    stats: 'In numbers',
    certificates: 'Certificates',
    contact: 'Contact',
    custom: 'More',
    gallery: 'Gallery',
    highlights: 'Highlights',
    video: 'Video',
    blog: 'Blog'
  } as Partial<Record<SectionKind, string>>,
  /** What the theme's shell draws: nav, switches, command menu, dock. */
  shell: SHELL_EN,
  /** What the sections draw besides the content: screen reader names, small labels. */
  section: SECTION_EN,
  /** The hero games' text. */
  game: GAME_EN
};

export type Strings = typeof en;
export const STRINGS: Record<string, Strings> = {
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

/**
 * The key a tag's text is kept under: its primary subtag (`es-MX` is `es`), but Chinese goes by script. `zh`, `zh-CN`,
 * `zh-SG`, `zh-MY` and `zh-Hans-*` are `zh-Hans`; `zh-TW`, `zh-HK`, `zh-MO` and `zh-Hant-*` are `zh-Hant`. A script
 * subtag beats the region. The builder's BUILDER_LANG_SCRIPT has a copy; `i18n.test.ts` checks they agree.
 */
export function langKey(tag: string): string {
  const [primary = '', ...rest] = tag.toLowerCase().split('-');
  if (primary !== 'zh') return primary;
  if (rest.includes('hant')) return 'zh-Hant';
  if (rest.includes('hans')) return 'zh-Hans';
  return rest.some((s) => s === 'tw' || s === 'hk' || s === 'mo') ? 'zh-Hant' : 'zh-Hans';
}

/** `en-GB` falls back to `en`, `zh-TW` to `zh-Hant`, and anything unknown to English. */
export const stringsFor = (language: string): Strings => STRINGS[language] ?? STRINGS[langKey(language)] ?? en;

/** A theme's own words (`packages/themes/src/<theme>/strings.ts`) in a page language, with the fallback of `stringsFor`. */
export const wordsFor = (theme: ThemeId, language: string): Record<string, string> =>
  themeWords(theme, Object.hasOwn(STRINGS, language) ? language : langKey(language));

// Primary subtags of languages written right to left, and the scripts that are.
const RTL = new Set(['ar', 'arc', 'azb', 'ckb', 'dv', 'fa', 'he', 'ks', 'pnb', 'prs', 'ps', 'sd', 'ug', 'ur', 'yi']);
const RTL_SCRIPTS = new Set(['arab', 'hebr', 'thaa', 'syrc', 'nkoo', 'adlm', 'rohg']);
/** `rtl` for a right-to-left language (`ur`, `ar-EG`) or script (`pa-Arab`), else `ltr` (`sd-Deva`). */
export const dirFor = (language: string): 'rtl' | 'ltr' => {
  // Extensions and private use (`-u-nu-arab`, `-x-...`) are not the script: they go first.
  const [primary = '', ...rest] = language
    .toLowerCase()
    .split(/-[a-z0-9]-/)[0]!
    .split('-');
  // A script subtag (four letters) decides first.
  const script = rest.find((s) => /^[a-z]{4}$/.test(s));
  return (script ? RTL_SCRIPTS.has(script) : RTL.has(primary)) ? 'rtl' : 'ltr';
};
