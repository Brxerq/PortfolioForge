import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind, ThemeId } from '@portfolioforge/schema';
import { exempt as forgeExempt, forge } from './forge';
import { exempt as paperExempt, paper } from './paper';
import { exempt as studioExempt, studio } from './studio';
import { exempt as terminalExempt, terminal } from './terminal';

/** Each theme's own section layouts, by theme id. Classic has none: it draws each kind's own variants. */
export const themed: Partial<Record<ThemeId, ThemedLayouts>> = { terminal, forge, paper, studio };

/** Each theme's kinds left to the kind's own variant, with reasons (`exempt` in `./<theme>/index.ts`). */
export const exempt: Partial<Record<ThemeId, Partial<Record<SectionKind, string>>>> = {
  terminal: terminalExempt,
  forge: forgeExempt,
  paper: paperExempt,
  studio: studioExempt
};
