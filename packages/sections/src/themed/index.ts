import type { ThemedLayouts } from '@portfolioforge/engine';
import type { ThemeId } from '@portfolioforge/schema';
import { forge } from './forge';
import { paper } from './paper';
import { studio } from './studio';
import { terminal } from './terminal';

/** Each theme's own section layouts, by theme id. Classic has none: it draws each kind's own variants. */
export const themed: Partial<Record<ThemeId, ThemedLayouts>> = { terminal, forge, paper, studio };
