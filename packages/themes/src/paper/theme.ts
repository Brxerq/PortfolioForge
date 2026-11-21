import { paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette } from '../classic/theme';
import type { Theme } from '../types';
import { PAPER_PALETTES } from './palettes';
import { DoubleRule, PaperShell } from './shell';

/** A newspaper: a masthead with the name as the nameplate, a lettered section index, each section under a heavy rule. */
export const paper: Theme = {
  id: 'paper',
  label: 'Paper',
  palettes: PAPER_PALETTES.map((p) => ({
    id: p.id,
    label: p.name,
    light: contractTokens(p, 'light'),
    dark: contractTokens(p, 'dark')
  })) as Theme['palettes'],
  // Self-hosted in paper/fonts.ts and classic/fonts.ts; Geist is Midnight's own file (forge/fonts).
  fonts: [
    { id: 'default', label: 'Newsreader + Inter' },
    { id: 'source', label: 'Source Serif 4 + Geist' },
    { id: 'lora', label: 'Lora + Space Grotesk' }
  ],
  defaults: {
    look: {
      mode: 'light',
      radius: 'sharp',
      density: 'comfortable',
      width: 'standard',
      motion: 'subtle',
      style: { avatar: 'square', avatarRing: 'none', background: 'flat', modeSwitch: 'wipe' }
    },
    decor: {
      frame: { variant: 'none', intensity: 50, color: 'accent' },
      texture: { variant: 'grain', intensity: 15 }
    },
    chrome: { separator: 'none', footer: 'columns', dock: 'none' }
  },
  // Every stock's rules, so a visitor can switch without a reload.
  css: PAPER_PALETTES.map(paletteCss).join(''),
  customPalette: (base, accent) => {
    const p = customClassicPalette(base, accent);
    return {
      palette: { id: 'custom', label: p.name, light: contractTokens(p, 'light'), dark: contractTokens(p, 'dark') },
      css: paletteCss(p)
    };
  },
  Shell: PaperShell,
  Divider: DoubleRule
};
