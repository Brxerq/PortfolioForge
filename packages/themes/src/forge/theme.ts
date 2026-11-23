import { paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette } from '../classic/theme';
import type { Theme } from '../types';
import { FORGE_PALETTES } from './palettes';
import { ForgeShell, SeamDivider } from './shell';

/** A night desk: one clean column, a pixel nameplate, raised bevelled controls, mono meta, light only where it means something. */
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
    { id: 'inter', label: 'Inter' },
    // Space Grotesk 700 for the headings instead of pixels (classic/fonts.ts loads it), Geist for the text.
    { id: 'grotesk', label: 'Space Grotesk' }
  ],
  defaults: {
    look: { mode: 'dark', radius: 'round', density: 'airy', width: 'standard' },
    decor: { frame: { variant: 'none', intensity: 50, color: 'accent' } },
    // `nav` places the bar (top: across the top; a phone has it at the bottom). look.style is left alone: a default here would replace the
    // person's whole style block, so forge.css draws each part's first option as Midnight's own (spin is a glow).
    chrome: { nav: 'top', separator: 'hatch', footer: 'line', dock: 'themed' }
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
  joined: ['about', 'activity'],
  // Its avatar frame draws rounded and blob as square; the frame rails draw nothing here (forge.css).
  hide: { avatar: ['rounded', 'blob'], frame: ['rails'] }
};
