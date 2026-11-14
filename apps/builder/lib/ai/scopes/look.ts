import { z } from 'zod';
import { Chrome, Decor, Look as LookSchema, type PortfolioConfig, type ThemeId } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import type { Scope } from './types';

// Only built themes: the schema lists every id, `check` refuses the ones not built yet.
const built = Object.keys(themes) as [ThemeId, ...ThemeId[]];
const Look = LookSchema.extend({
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
  read: (config, { full }) => (full ? { look: config.look, decor: config.decor, chrome: config.chrome } : config.look),
  write: (config, { full }, value) => {
    if (!full) return { ...config, look: value as PortfolioConfig['look'] };
    const { look, decor, chrome } = value as Design;
    return { ...config, look, decor, chrome };
  },
  guide: (config) =>
    [
      `The page's design. The theme now is ${config.look.theme}.`,
      'Each theme has its own palettes and font pairs: when you change the theme, pick a palette and fonts of that theme.',
      ...Object.values(themes).map(
        (t) =>
          `- ${t!.id}: palettes ${t!.palettes.map((p) => p.id).join(', ')}; fonts ${t!.fonts.map((f) => f.id).join(', ')}`
      ),
      'Instead of a palette id, own colours are { "kind": "custom", "base": "#rrggbb", "accent": "#rrggbb" }.'
    ].join('\n')
};
