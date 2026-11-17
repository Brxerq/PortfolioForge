import type { ThemeId } from '@portfolioforge/schema';
import { classic } from './classic/theme';
import { terminal } from './terminal/theme';
import { forge } from './forge/theme';
import { paper } from './paper/theme';
import { studio } from './studio/theme';
import type { Theme } from './types';

export * from './contrast';
export * from './part-colors';
export * from './svg-file';
export { namePlatePath, namePlateSvg, namePlateUnknown } from './forge/name-plate';
export * from './types';
export * from './shell-strings';
export * from './theme-words';

/** Add a theme: create its file and add one line here. */
export const themes: Partial<Record<ThemeId, Theme>> = { classic, terminal, forge, paper, studio };

/** Falls back to Classic for a theme that is not built yet. */
export const getTheme = (id: ThemeId): Theme => themes[id] ?? classic;
