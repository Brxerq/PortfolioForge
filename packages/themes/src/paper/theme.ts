import { mix, paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette, readable } from '../classic/theme';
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
      // The reference look: heavy rules over each section head.
      themeOptions: { paper: { rule: 'heavy' } },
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
    // Every second chapter sits on --pp-tone (4% ink, mixed in oklab): 6% in sRGB leaves a margin.
    for (const [m, toward] of [
      ['light', '#000000'],
      ['dark', '#ffffff']
    ] as const) {
      const c = p[m];
      const tone = mix(c.background, c.foreground, 0.06);
      c.link = readable(c.link, toward, 4.5, c.background, tone);
      c.linkHover = readable(c.linkHover, toward, 4.5, c.background, tone);
      c.mutedForeground = readable(c.mutedForeground, toward, 4.5, c.background, c.muted, tone);
    }
    return {
      palette: { id: 'custom', label: p.name, light: contractTokens(p, 'light'), dark: contractTokens(p, 'dark') },
      css: paletteCss(p)
    };
  },
  Shell: PaperShell,
  Divider: DoubleRule,
  // A printed page: no glass or coloured skies. The rails, the line footer (drawn as columns) and its own dock (none)
  // draw nothing new here.
  hide: {
    avatarRing: ['dashed'],
    card: ['glass'],
    background: ['aurora', 'horizon'],
    frame: ['rails'],
    footer: ['line'],
    dock: ['themed']
  }
};
