import { z } from 'zod';
import { Chrome, Decor, Look as LookSchema, type PortfolioConfig, type ThemeId } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import type { Scope } from './types';

// Only built themes: the schema lists every id, `check` refuses the ones not built yet.
const built = Object.keys(themes) as [ThemeId, ...ThemeId[]];
// shortcut: the AI does not set each theme's own choices (look.themeOptions): the providers take too few optional
// keys. The Design step sets them; a write keeps them. Add them here when a provider limit allows.
const Look = LookSchema.omit({ themeOptions: true }).extend({
  theme: z.enum(built),
  visitorThemes: z.array(z.enum(built)).max(3).optional()
});

/** With `target.full`: the look, the decorations (frame, grid, rulers, texture, pointer, background) and the chrome. */
const Design = z.strictObject({ look: Look, decor: Decor, chrome: Chrome });
type Design = z.infer<typeof Design>;

/** The look: theme, palette, mode, corners, spacing, style parts; with `full` also `decor` and `chrome`. */
export const look: Scope = {
  id: 'look',
  label: 'the look',
  root: 'look',
  schema: (_config, { full }) => (full ? Design : Look),
  read: (config, { full }) => {
    const rest = { ...config.look };
    delete rest.themeOptions;
    return full ? { look: rest, decor: config.decor, chrome: config.chrome } : rest;
  },
  write: (config, { full }, value) => {
    const keep = (look: object) =>
      ({
        ...look,
        ...(config.look.themeOptions && { themeOptions: config.look.themeOptions })
      }) as PortfolioConfig['look'];
    if (!full) return { ...config, look: keep(value as object) };
    const { look, decor, chrome } = value as Design;
    return { ...config, look: keep(look), decor, chrome };
  },
  guide: (config) =>
    [
      `The page's design. The theme now is ${config.look.theme}.`,
      'Each theme has its own palettes and font pairs: when you change the theme, pick a palette and fonts of that theme.',
      ...Object.values(themes).map(
        (t) =>
          `- ${t!.id}: palettes ${t!.palettes.map((p) => p.id).join(', ')}; fonts ${t!.fonts.map((f) => f.id).join(', ')}`
      ),
      `Only ${Object.values(themes)
        .filter((t) => t!.customPalette)
        .map((t) => t!.id)
        .join(
          ', '
        )} take own colours instead of a palette id: { "kind": "custom", "base": "#rrggbb", "accent": "#rrggbb" }.`,
      // A section's own colour is set from that section's Edit with AI; here a colour wish is the whole page's.
      'The look colours the whole page: one section takes its own colour in its own Edit with AI, not here, and no section has a background of its own. For a colour wish like "make the page red" or "a dark blue background", set palette to own colours with that colour as base (it tints the page background) and as accent (links, buttons, frames). For a dark background colour set mode to dark, and use a bright shade of that colour as base and accent (for dark blue #2563eb): the dark page keeps only a little of the base. With the classic theme, also set style.background to gradient: it tints the top of the page, the hero, with the accent.',
      '"The header" means the hero, the name banner at the top, unless the person says nav, menu or top bar: then it is the top nav, which takes the same palette.',
      'look.colors (button, tag, title, avatarRing) colours that one part only: use it when the person names that part.'
    ].join('\n')
};
