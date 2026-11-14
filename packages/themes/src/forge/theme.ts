import { paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette } from '../classic/theme';
import type { Theme } from '../types';
import { FORGE_PALETTES } from './palettes';
import { ForgeShell, SeamDivider } from './shell';

/** A forge at night: a dark film frame, large pixel headings, hot-metal colours and sparks. */
export const forge: Theme = {
  // People see "Midnight"; the id stays `forge`, so saved configs keep loading.
  id: 'forge',
  label: 'Midnight',
  palettes: FORGE_PALETTES.map((p) => ({
    id: p.id,
    label: p.name,
    light: contractTokens(p, 'light'),
    dark: contractTokens(p, 'dark')
  })) as Theme['palettes'],
  // Geist is self-hosted in forge/fonts; Inter in classic/fonts.ts.
  fonts: [
    { id: 'default', label: 'Geist' },
    { id: 'inter', label: 'Inter' }
  ],
  defaults: {
    look: { mode: 'dark', radius: 'round', density: 'airy', width: 'standard' },
    decor: { frame: { variant: 'none', intensity: 50, color: 'accent' } },
    chrome: { separator: 'hatch', footer: 'line', dock: 'themed' }
  },
  // Every palette's rules, so a visitor can switch without a reload.
  css: FORGE_PALETTES.map(paletteCss).join(''),
  customPalette: (base, accent) => {
    const p = customClassicPalette(base, accent);
    return {
      palette: { id: 'custom', label: p.name, light: contractTokens(p, 'light'), dark: contractTokens(p, 'dark') },
      css: paletteCss(p)
    };
  },
  Shell: ForgeShell,
  Divider: SeamDivider,
  joined: ['about', 'activity']
};
