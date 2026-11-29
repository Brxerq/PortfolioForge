import type { ThemeId, ThemeOptions } from '@portfolioforge/schema';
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
export { REPO_URL } from './credit';
export * from './shell-strings';
export * from './theme-words';

/** Add a theme: create its file and add one line here. */
export const themes: Partial<Record<ThemeId, Theme>> = { classic, terminal, forge, paper, studio };

/** Falls back to Classic for a theme that is not built yet. */
export const getTheme = (id: ThemeId): Theme => themes[id] ?? classic;

/**
 * The page's theme options after a switch to `theme`: the theme's own starting choices (its `defaults.look.themeOptions`)
 * under its key, with any the person already set for it on top. Other themes' options stay.
 */
export function switchedThemeOptions(had: ThemeOptions | undefined, theme: Theme): ThemeOptions | undefined {
  const own = theme.defaults.look.themeOptions;
  if (!own) return had;
  const merged: Record<string, unknown> = { ...had };
  for (const [key, value] of Object.entries(own))
    merged[key] = { ...value, ...(had as Record<string, object | undefined> | undefined)?.[key] };
  return merged as ThemeOptions;
}
