import type { SectionKind } from '@portfolioforge/schema';
import { GAME_EN, SECTION_EN, SHELL_EN } from '@portfolioforge/themes';
import { ar } from './strings/ar';
import { de } from './strings/de';
import { es } from './strings/es';
import { fr } from './strings/fr';
import { ur } from './strings/ur';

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
    gallery: 'Gallery'
  } as Partial<Record<SectionKind, string>>,
  /** What the theme's shell draws: nav, switches, command menu, dock. */
  shell: SHELL_EN,
  /** What the sections draw besides the content: screen reader names, small labels. */
  section: SECTION_EN,
  /** The hero games' text. */
  game: GAME_EN
};

export type Strings = typeof en;
export const STRINGS: Record<string, Strings> = { en, ur, ar, es, fr, de };

/** `en-GB` falls back to `en`, and anything unknown to English. */
export const stringsFor = (language: string): Strings => STRINGS[language] ?? STRINGS[language.split('-')[0]!] ?? en;

// Primary subtags of languages written right to left.
const RTL = new Set(['ar', 'arc', 'ckb', 'dv', 'fa', 'he', 'ks', 'ps', 'sd', 'ug', 'ur', 'yi']);
/** `rtl` for a right-to-left language (`ur`, `ar-EG`), else `ltr`. */
export const dirFor = (language: string): 'rtl' | 'ltr' =>
  RTL.has(language.split('-')[0]!.toLowerCase()) ? 'rtl' : 'ltr';
