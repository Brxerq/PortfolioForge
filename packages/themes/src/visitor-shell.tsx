'use client';
import type { ReactNode } from 'react';
import type { ThemeId } from '@portfolioforge/schema';
import { useActiveTheme, VisitorThemes } from './classic/theme-switch';
import { getTheme } from './index';
import type { ShellProps } from './types';

// The engine reaches the client-side strings provider through this entry point.
export { StringsProvider } from './classic/strings';
export { LanguagesProvider, VisitorLanguages } from './classic/language-switch';
export { ThemeSwitch, VisitorThemes } from './classic/theme-switch';

type ShellChrome = Pick<ShellProps, 'rails' | 'footer' | 'dock' | 'words' | 'decor' | 'chrome'>;
/** One theme a visitor can see: its id, its decor and chrome (its defaults applied) and its own words. */
export type VisitorLook = { id: ThemeId } & ShellChrome;

/**
 * The page's shell when the owner offers more than one theme (look.visitorThemes): draws the shell of the theme
 * on <html>, which a visitor's switch changes, around that theme's own section tree (`bodies`; `children` for the
 * page's own theme). Only the active tree is mounted, so ids stay unique. The first look is the page's own theme,
 * which the server renders.
 */
export function VisitorShell({
  looks,
  bodies,
  children,
  ...props
}: Omit<ShellProps, keyof ShellChrome> & {
  looks: [VisitorLook, ...VisitorLook[]];
  bodies?: Partial<Record<ThemeId, ReactNode>>;
}) {
  const active = useActiveTheme(looks[0].id);
  const { id, ...chrome } = looks.find((l) => l.id === active) ?? looks[0];
  const Shell = getTheme(id).Shell;
  const body = bodies?.[id] ?? children;
  if (!Shell) return body;
  return (
    <VisitorThemes.Provider value={looks.map((l) => ({ id: l.id, label: getTheme(l.id).label }))}>
      <Shell key={id} {...props} {...chrome}>
        {body}
      </Shell>
    </VisitorThemes.Provider>
  );
}
