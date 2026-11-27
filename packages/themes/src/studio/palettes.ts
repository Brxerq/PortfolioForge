import { contrast } from '../contrast';
import { mix, ramp, type Mode, type Palette } from '../classic/palettes';

/**
 * Studio's colour sets, in the shape of Classic's palettes (the section kit reads the same variables). Each also has
 * six tile colours per mode (STUDIO_TILES), the solid blocks of the board. All original to this repo.
 */
export const STUDIO_PALETTES: [Palette, ...Palette[]] = [
  {
    id: 'poster',
    name: 'Poster',
    source: 'PortfolioForge',
    note: 'Vermilion, cobalt, yellow, pink, steel and ink on cool newsprint; dark is the same set, deeper, on near-black.',
    accent: ramp('#ff4a1c', '#eef0f2', '#0f1012'),
    light: {
      background: '#eef0f2',
      foreground: '#111214',
      border: '#111214',
      muted: '#e1e5ea',
      mutedForeground: '#111214',
      popover: '#f8f9fb',
      popoverForeground: '#111214',
      info: '#1f45c7',
      link: '#111214',
      linkHover: '#111214'
    },
    dark: {
      background: '#0f1012',
      foreground: '#eef0f2',
      border: '#eef0f2',
      muted: '#1b1d21',
      mutedForeground: '#eef0f2',
      popover: '#17191c',
      popoverForeground: '#eef0f2',
      info: '#ffd400',
      link: '#eef0f2',
      linkHover: '#eef0f2'
    }
  },
  {
    id: 'riso',
    name: 'Riso',
    source: 'PortfolioForge',
    note: 'Fluorescent pink, blue, yellow, teal and orange, like a two-drum print, on warm paper.',
    accent: ramp('#ff48b0', '#f7f3ea', '#13121c'),
    light: {
      background: '#f7f3ea',
      foreground: '#1b1a2e',
      border: '#1b1a2e',
      muted: '#ece6d8',
      mutedForeground: '#1b1a2e',
      popover: '#fffcf5',
      popoverForeground: '#1b1a2e',
      info: '#9a5d08',
      link: '#1b1a2e',
      linkHover: '#1b1a2e'
    },
    dark: {
      background: '#13121c',
      foreground: '#f2eee6',
      border: '#f2eee6',
      muted: '#1d1c2a',
      mutedForeground: '#f2eee6',
      popover: '#1a1925',
      popoverForeground: '#f2eee6',
      info: '#ffe800',
      link: '#f2eee6',
      linkHover: '#f2eee6'
    }
  },
  {
    id: 'candy',
    name: 'Candy',
    source: 'PortfolioForge',
    note: 'A pastel set on pink-white; dark keeps the hues, deeper, on plum-black.',
    accent: ramp('#e86aa6', '#fff8fb', '#18131c'),
    light: {
      background: '#fff8fb',
      foreground: '#2a1f33',
      border: '#2a1f33',
      muted: '#f8ebf3',
      mutedForeground: '#2a1f33',
      popover: '#ffffff',
      popoverForeground: '#2a1f33',
      info: '#9a5d08',
      link: '#2a1f33',
      linkHover: '#2a1f33'
    },
    dark: {
      background: '#18131c',
      foreground: '#f7eef5',
      border: '#f7eef5',
      muted: '#241d29',
      mutedForeground: '#f7eef5',
      popover: '#1f1924',
      popoverForeground: '#f7eef5',
      info: '#fdf3a7',
      link: '#f7eef5',
      linkHover: '#f7eef5'
    }
  },
  {
    id: 'ink',
    name: 'Ink',
    source: 'PortfolioForge',
    note: 'Greys and one electric blue.',
    accent: ramp('#2f5bff', '#f4f3f0', '#0e0e0e'),
    light: {
      background: '#f4f3f0',
      foreground: '#141414',
      border: '#141414',
      muted: '#e9e7e2',
      mutedForeground: '#141414',
      popover: '#fbfaf8',
      popoverForeground: '#141414',
      info: '#8a5a00',
      link: '#141414',
      linkHover: '#141414'
    },
    dark: {
      background: '#0e0e0e',
      foreground: '#f0efec',
      border: '#f0efec',
      muted: '#1a1a19',
      mutedForeground: '#f0efec',
      popover: '#161615',
      popoverForeground: '#f0efec',
      info: '#ffd166',
      link: '#f0efec',
      linkHover: '#f0efec'
    }
  }
];

/** Six tile fills per palette and mode, before `tiles()` picks each one's text colour. */
const FILLS: Record<string, { light: string[]; dark: string[] }> = {
  poster: {
    light: ['#ff4a1c', '#2f5bff', '#ffd400', '#ff9fb4', '#9fb3c8', '#111214'],
    dark: ['#c2310f', '#2747c9', '#d9b400', '#c45f78', '#5d7290', '#eef0f2']
  },
  riso: {
    light: ['#ff48b0', '#0078bf', '#ffe800', '#00a3a0', '#ff6c2f', '#1b1a2e'],
    dark: ['#c21f80', '#0062a0', '#d9c400', '#00807d', '#d9531c', '#f2eee6']
  },
  candy: {
    light: ['#ffc8dd', '#bde0fe', '#fdf3a7', '#c1f0d7', '#e2cdfd', '#ffd6a5'],
    dark: ['#8a3d63', '#335f8a', '#857a2c', '#2f7a5a', '#6a4f99', '#8f5a26']
  },
  ink: {
    light: ['#141414', '#e2e0db', '#2f5bff', '#bdbab3', '#6b6964', '#ffffff'],
    dark: ['#f0efec', '#2a2a28', '#3c64ff', '#4a4946', '#77756f', '#000000']
  }
};

/** Activity's heat ends per palette and mode: [palest, fullest]; studio.css mixes the five steps between them, in even
 * gaps. Dark runs from a deep amber (not a grey) up to the full ink. */
type Heat = { light: [string, string]; dark: [string, string] };
export const HEAT: Record<string, Heat> = {
  poster: { light: ['#f5e8bd', '#ffd400'], dark: ['#4f3000', '#ffd400'] },
  riso: { light: ['#f6efc0', '#ffe800'], dark: ['#4f3400', '#ffe800'] },
  candy: { light: ['#f9e4ee', '#e86aa6'], dark: ['#5a2440', '#ff9fcf'] },
  ink: { light: ['#dfe5fb', '#2f5bff'], dark: ['#162060', '#6f8cff'] }
};

/** Heat from own colours: the accent, from a pale tint on the page up to the accent itself. */
export function customHeat(p: Palette, accent: string): Heat {
  return { light: [mix(accent, p.light.background, 0.75), accent], dark: [mix(accent, '#000000', 0.6), accent] };
}

/**
 * Each fill with its text: the mode's page ink or page colour, whichever reads better. When neither passes AA
 * (a mid-tone), the fill moves away from the text until it does, so any two own colours still give readable tiles.
 */
export function tiles(fills: string[], m: Mode): [string, string, string][] {
  return fills.map((fill) => {
    let fg = contrast(m.foreground, fill) >= contrast(m.background, fill) ? m.foreground : m.background;
    // Close to the limit (paper on cobalt, 4.53:1): pure white or black reads better, so the fill keeps its hue.
    const pure = contrast(fg, '#000000') > contrast(fg, '#ffffff') ? '#ffffff' : '#000000';
    if (contrast(fg, fill) < 5 && contrast(pure, fill) > contrast(fg, fill)) fg = pure;
    // Light text: darken the fill; dark text: lighten it.
    const away = contrast(fg, '#000000') > contrast(fg, '#ffffff') ? '#000000' : '#ffffff';
    let bg = fill;
    // Whole steps up to t = 1 exactly, so pure black or white is always tried.
    for (let i = 1; i <= 20 && contrast(fg, bg) < 4.5; i++) bg = mix(fill, away, i / 20);
    // The other page colour: a button on the field is filled with the field's text and lettered in this one.
    return [bg, fg, contrast(m.foreground, fg) >= contrast(m.background, fg) ? m.foreground : m.background];
  });
}

/** Every palette's tiles, light and dark, with their text colours. */
export const STUDIO_TILES: Record<string, { light: [string, string, string][]; dark: [string, string, string][] }> =
  Object.fromEntries(
    STUDIO_PALETTES.map((p) => [
      p.id,
      { light: tiles(FILLS[p.id]!.light, p.light), dark: tiles(FILLS[p.id]!.dark, p.dark) }
    ])
  );

/** Tiles from own colours: the accent, the base and their mixes, then the ink. */
export function customTiles(p: Palette, base: string, accent: string) {
  const set = (m: Mode, toward: string) => [
    accent,
    mix(base, toward, 0.35),
    mix(accent, toward, 0.55),
    base,
    mix(accent, base, 0.5),
    m.foreground
  ];
  return { light: tiles(set(p.light, '#ffffff'), p.light), dark: tiles(set(p.dark, '#000000'), p.dark) };
}

/**
 * A tag chip's fill on a tile: a step toward the tile's text, or, where that drops the text under AA (a tile near
 * 4.5:1), a step toward its other page colour.
 */
export function tileChip(bg: string, fg: string, off: string) {
  const soft = mix(bg, fg, 0.09);
  return contrast(fg, soft) >= 4.5 ? soft : mix(bg, off, 0.09);
}

/**
 * The tiles as CSS variables, --studio-tile-1 to -6 with each -fg, -off and -chip, and the heat ends, for light and
 * dark.
 */
export function tileCss(
  id: string,
  t: { light: [string, string, string][]; dark: [string, string, string][] },
  heat: Heat
) {
  const vars = (list: [string, string, string][], [lo, hi]: [string, string]) =>
    list
      .map(
        ([bg, fg, off], i) =>
          `--studio-tile-${i + 1}:${bg};--studio-tile-${i + 1}-fg:${fg};--studio-tile-${i + 1}-off:${off};` +
          `--studio-tile-${i + 1}-chip:${tileChip(bg, fg, off)};`
      )
      .join('') + `--studio-heat-lo:${lo};--studio-heat-hi:${hi};`;
  return `html[data-palette='${id}']{${vars(t.light, heat.light)}}html[data-palette='${id}'].dark{${vars(t.dark, heat.dark)}}`;
}
