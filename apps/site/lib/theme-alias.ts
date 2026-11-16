/** The built themes but Classic: its kit, CSS and shell are shared by every theme, so it always ships. */
export const OTHER_THEMES = ['terminal', 'forge', 'paper', 'studio'];

/**
 * The imports that bring in a theme: its CSS, its theme.ts (with its shell) from packages/themes/src/index.ts, and
 * its section layouts from packages/sections/src/themed/index.ts. The relative keys match those two imports only
 * (theme-alias.test.ts checks each occurs once).
 */
const imports = (id: string) => [`@portfolioforge/themes/${id}.css`, `./${id}/theme`, `./${id}`];

/**
 * A production build ships look.theme and look.visitorThemes only: Turbopack puts every client component of the page
 * in one chunk, so each other theme's shell and layouts would load with the page and never draw. Their imports
 * become stubs: empty CSS, and `undefined` for the theme and its layouts, which the page reads as "not built"
 * (a needed theme stubbed by mistake fails the build in renderIssues). Translations swap texts only: same themes.
 */
export function unusedThemeAlias(look: { theme?: string; visitorThemes?: string[] }): Record<string, string> {
  const used = new Set<string>([look.theme ?? 'classic', ...(look.visitorThemes ?? [])]);
  const alias: Record<string, string> = {};
  for (const id of OTHER_THEMES)
    if (!used.has(id))
      for (const key of imports(id)) alias[key] = key.endsWith('.css') ? './lib/empty.css' : './lib/no-theme.ts';
  return alias;
}
