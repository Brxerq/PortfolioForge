'use client';
import type { ThemeId } from '@portfolioforge/schema';
import { useActiveTheme, VisitorThemes } from './classic/theme-switch';
import { getTheme } from './index';
import type { ShellProps } from './types';

// The engine reaches the client-side strings provider through this entry point.
export { StringsProvider } from './classic/strings';
export { LanguagesProvider, VisitorLanguages } from './classic/language-switch';

type ShellChrome = Pick<ShellProps, 'rails' | 'footer' | 'dock'>;
/** One theme a visitor can see: its id and the chrome its defaults turn on. */
export type VisitorLook = { id: ThemeId } & ShellChrome;

/**
 * The page's shell when the owner offers more than one theme (look.visitorThemes): draws the shell of the theme
 * on <html>, which a visitor's switch changes. The sections are the same nodes in every shell. The first look is
 * the page's own theme, which the server renders.
 */
export function VisitorShell({
  looks,
  children,
  ...props
}: Omit<ShellProps, keyof ShellChrome> & { looks: [VisitorLook, ...VisitorLook[]] }) {
  const active = useActiveTheme(looks[0].id);
  const { id, ...chrome } = looks.find((l) => l.id === active) ?? looks[0];
  const Shell = getTheme(id).Shell;
  if (!Shell) return children;
  return (
    <VisitorThemes.Provider value={looks.map((l) => ({ id: l.id, label: getTheme(l.id).label }))}>
      <Shell {...props} {...chrome}>
        {children}
      </Shell>
    </VisitorThemes.Provider>
  );
}
