import type { ThemeId } from '@portfolioforge/schema';
import { classic } from './classic/theme';
import { terminal } from './terminal/theme';
import { forge } from './forge/theme';
import type { Theme } from './types';

export * from './contrast';
export * from './part-colors';
export * from './svg-file';
export { namePlateSvg, namePlateUnknown } from './forge/name-plate';
export * from './types';
export * from './shell-strings';

/** Add a theme: create its file and add one line here. */
export const themes: Partial<Record<ThemeId, Theme>> = { classic, terminal, forge };

/** Falls back to Classic for a theme that is not built yet. */
export const getTheme = (id: ThemeId): Theme => themes[id] ?? classic;
