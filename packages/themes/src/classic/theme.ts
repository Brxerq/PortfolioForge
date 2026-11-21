import { contrast } from '../contrast';
import type { ColorTokens, Palette, Theme } from '../types';
import { mix, paletteCss, PALETTES, ramp, type Palette as ClassicPalette } from './palettes';
import { StripeSeparator } from './separator';
import { ClassicShell } from './shell';

/** The page's own colours (classic.css), as the token contract names them. */
const base: Palette = {
  id: 'default',
  label: 'Match day',
  light: {
    bg: '#fcfcfe',
    surface: '#ffffff',
    'surface-2': '#f0f3fa',
    fg: '#0f1428',
    'fg-muted': '#586178',
    border: '#dde2ee',
    accent: '#2e5ce6',
    'accent-fg': '#ffffff',
    link: '#2147c2',
    focus: '#2e5ce6',
    danger: '#c4302b',
    success: '#1f7a4a',
    hatch: 'color-mix(in oklab, #2e5ce6 13%, transparent)',
    'heat-0': '#eef1f8',
    'heat-1': '#c9d8ff',
    'heat-2': '#93aefc',
    'heat-3': '#456fea',
    'heat-4': '#1b3896'
  },
  dark: {
    bg: '#070a14',
    surface: '#0f1424',
    'surface-2': '#151b2c',
    fg: '#eef1f8',
    'fg-muted': '#9aa3b8',
    border: '#1d2438',
    accent: '#5b84f7',
    'accent-fg': '#070a14',
    link: '#8eabff',
    focus: '#8eabff',
    danger: '#ff7a70',
    success: '#5fd39a',
    hatch: 'color-mix(in oklab, #5b84f7 14%, transparent)',
    'heat-0': '#121828',
    'heat-1': '#17244f',
    'heat-2': '#2444a8',
    'heat-3': '#5b84f7',
    'heat-4': '#c3d4ff'
  }
};

/** Moves `color` toward `toward` in small steps until it reaches `min` contrast on every background. */
export function readable(color: string, toward: string, min: number, ...on: string[]) {
  let out = color;
  // Whole steps up to t = 1 exactly, so pure black or white is always tried.
  for (let i = 1; i <= 20 && on.some((bg) => contrast(out, bg) < min); i++) out = mix(color, toward, i / 20);
  return out;
}

/**
 * The contract tokens for one of the ported palettes. The Classic styles read the palette's own
 * variables (palettes.ts); these are for anything that speaks only the contract, so text colours are
 * nudged where needed to pass its contrast rules.
 */
export function contractTokens(p: ClassicPalette, mode: 'light' | 'dark'): ColorTokens {
  const c = p[mode];
  const accent = p.accent[mode === 'light' ? 5 : 4]!;
  const surfaces = [c.background, c.popover, c.muted];
  return {
    ...base[mode],
    bg: c.background,
    surface: c.popover,
    'surface-2': c.muted,
    fg: readable(c.foreground, mode === 'light' ? '#000000' : '#ffffff', 4.5, ...surfaces),
    'fg-muted': readable(c.mutedForeground, c.foreground, 4.5, ...surfaces),
    border: c.border,
    accent,
    'accent-fg': readable(
      c.background,
      contrast('#000000', accent) > contrast('#ffffff', accent) ? '#000000' : '#ffffff',
      4.5,
      accent
    ),
    link: readable(c.link, c.foreground, 4.5, c.background, c.popover),
    focus: readable(c.link, c.foreground, 3, c.background),
    hatch: `color-mix(in oklab, ${accent} 13%, transparent)`,
    'heat-0': c.muted,
    'heat-1': mix(c.background, accent, 0.3),
    'heat-2': mix(c.background, accent, 0.65),
    'heat-3': accent,
    'heat-4': p.accent[mode === 'light' ? 8 : 1]!
  };
}

/**
 * A Classic palette from two colours: `base` tints the page, `accent` is the brand colour.
 * Text and link colours are moved toward black or white until they pass AA, like the ported palettes.
 */
export function customClassicPalette(base: string, accent: string): ClassicPalette {
  // The schema also allows #abc; the mixer needs #aabbcc.
  const long = (hex: string) =>
    (hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex).toLowerCase();
  base = long(base);
  accent = long(accent);
  const lightBg = mix(base, '#ffffff', 0.94);
  const darkBg = mix(base, '#000000', 0.86);
  const light = {
    background: lightBg,
    foreground: readable(mix(base, '#000000', 0.86), '#000000', 7, lightBg),
    border: mix(base, '#ffffff', 0.72),
    muted: mix(base, '#ffffff', 0.86),
    mutedForeground: readable(mix(base, '#000000', 0.55), '#000000', 4.5, lightBg, mix(base, '#ffffff', 0.86)),
    popover: lightBg,
    popoverForeground: readable(mix(base, '#000000', 0.86), '#000000', 7, lightBg),
    info: readable('#d97706', '#000000', 3, lightBg),
    link: readable(accent, '#000000', 4.5, lightBg),
    linkHover: readable(mix(accent, '#000000', 0.3), '#000000', 4.5, lightBg)
  };
  const dark = {
    background: darkBg,
    foreground: readable(mix(base, '#ffffff', 0.9), '#ffffff', 7, darkBg),
    border: mix(base, '#000000', 0.6),
    muted: mix(base, '#000000', 0.74),
    mutedForeground: readable(mix(base, '#ffffff', 0.6), '#ffffff', 4.5, darkBg, mix(base, '#000000', 0.74)),
    popover: mix(base, '#000000', 0.8),
    popoverForeground: readable(mix(base, '#ffffff', 0.9), '#ffffff', 7, darkBg),
    info: readable('#fbbf24', '#ffffff', 3, darkBg),
    link: readable(accent, '#ffffff', 4.5, darkBg, mix(base, '#000000', 0.8)),
    linkHover: readable(mix(accent, '#ffffff', 0.3), '#ffffff', 4.5, darkBg)
  };
  return {
    id: 'custom',
    name: 'Own colours',
    source: 'look.palette',
    note: 'Built from the two colours in the config.',
    accent: ramp(accent, lightBg, darkBg),
    light,
    dark
  };
}

/** Clean framed column with hatch rails and stripe dividers. */
export const classic: Theme = {
  id: 'classic',
  label: 'Classic',
  fonts: [
    { id: 'default', label: 'Inter' },
    { id: 'serif', label: 'Lora' },
    { id: 'grotesk', label: 'Space Grotesk' },
    { id: 'mono', label: 'JetBrains Mono' }
  ],
  palettes: [
    base,
    ...PALETTES.map((p) => ({
      id: p.id,
      label: p.name,
      light: contractTokens(p, 'light'),
      dark: contractTokens(p, 'dark')
    }))
  ],
  defaults: {
    look: { radius: 'soft', density: 'comfortable', width: 'standard' },
    decor: { frame: { variant: 'rails', intensity: 50, color: 'accent' } },
    chrome: { separator: 'hatch', footer: 'line', dock: 'themed' }
  },
  // Every palette's rules, so a visitor can switch without a reload.
  css: PALETTES.map(paletteCss).join(''),
  customPalette: (base, accent) => {
    const p = customClassicPalette(base, accent);
    return {
      palette: { id: 'custom', label: p.name, light: contractTokens(p, 'light'), dark: contractTokens(p, 'dark') },
      css: paletteCss(p)
    };
  },
  Shell: ClassicShell,
  Divider: StripeSeparator,
  // The social links, the overview and the activity graph share one frame, with no stripe between them.
  joined: ['about', 'activity']
};
