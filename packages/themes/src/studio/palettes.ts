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
    note: 'Tomato, sun, mint, sky, lilac and ink on cream; dark is the same set, deeper, on near-black.',
    accent: ramp('#ff6247', '#fbf6ea', '#12110f'),
    light: {
      background: '#fbf6ea',
      foreground: '#17140f',
      border: '#d9d0bd',
      muted: '#f1e9d6',
      mutedForeground: '#5a5246',
      popover: '#fffdf7',
      popoverForeground: '#17140f',
      info: '#a14a07',
      link: '#b4321c',
      linkHover: '#7d200f'
    },
    dark: {
      background: '#12110f',
      foreground: '#f6f0e2',
      border: '#3a352c',
      muted: '#1f1c18',
      mutedForeground: '#b9ae9a',
      popover: '#1a1814',
      popoverForeground: '#f6f0e2',
      info: '#ffc933',
      link: '#ff8a70',
      linkHover: '#ffb3a1'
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
      border: '#d8d1c0',
      muted: '#ece6d8',
      mutedForeground: '#57536a',
      popover: '#fffcf5',
      popoverForeground: '#1b1a2e',
      info: '#9a5d08',
      link: '#b0186f',
      linkHover: '#7d0f4f'
    },
    dark: {
      background: '#13121c',
      foreground: '#f2eee6',
      border: '#34324a',
      muted: '#1d1c2a',
      mutedForeground: '#b3aec4',
      popover: '#1a1925',
      popoverForeground: '#f2eee6',
      info: '#ffe800',
      link: '#ff7cc6',
      linkHover: '#ffb0dd'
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
      border: '#ecd9e6',
      muted: '#f8ebf3',
      mutedForeground: '#6a5a72',
      popover: '#ffffff',
      popoverForeground: '#2a1f33',
      info: '#9a5d08',
      link: '#a8327a',
      linkHover: '#78204f'
    },
    dark: {
      background: '#18131c',
      foreground: '#f7eef5',
      border: '#3b3040',
      muted: '#241d29',
      mutedForeground: '#c4b5c9',
      popover: '#1f1924',
      popoverForeground: '#f7eef5',
      info: '#fdf3a7',
      link: '#ff9fcf',
      linkHover: '#ffc8e3'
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
      border: '#d4d2cc',
      muted: '#e9e7e2',
      mutedForeground: '#55534e',
      popover: '#fbfaf8',
      popoverForeground: '#141414',
      info: '#8a5a00',
      link: '#2448d8',
      linkHover: '#172f99'
    },
    dark: {
      background: '#0e0e0e',
      foreground: '#f0efec',
      border: '#333230',
      muted: '#1a1a19',
      mutedForeground: '#b0aea8',
      popover: '#161615',
      popoverForeground: '#f0efec',
      info: '#ffd166',
      link: '#8aa4ff',
      linkHover: '#b8c8ff'
    }
  }
];

/** Six tile fills per palette and mode, before `tiles()` picks each one's text colour. */
const FILLS: Record<string, { light: string[]; dark: string[] }> = {
  poster: {
    light: ['#ff6247', '#ffc933', '#5fd3a6', '#62b6ff', '#b79cff', '#17140f'],
    dark: ['#c2391f', '#e0a91c', '#1e9e72', '#2f7fd6', '#7d5cd6', '#f6f0e2']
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

/**
 * Each fill with its text: the mode's page ink or page colour, whichever reads better. When neither passes AA
 * (a mid-tone), the fill moves away from the text until it does, so any two own colours still give readable tiles.
 */
export function tiles(fills: string[], m: Mode): [string, string, string][] {
  return fills.map((fill) => {
    const fg = contrast(m.foreground, fill) >= contrast(m.background, fill) ? m.foreground : m.background;
    // Light text: darken the fill; dark text: lighten it.
    const away = contrast(fg, '#000000') > contrast(fg, '#ffffff') ? '#000000' : '#ffffff';
    let bg = fill;
    for (let t = 0.05; t <= 1 && contrast(fg, bg) < 4.5; t += 0.05) bg = mix(fill, away, t);
    // The other page colour: a button on the field is filled with the field's text and lettered in this one.
    return [bg, fg, fg === m.foreground ? m.background : m.foreground];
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

/** The tiles as CSS variables, --studio-tile-1 to -6 with each -fg and -off, for light and dark. */
export function tileCss(id: string, t: { light: [string, string, string][]; dark: [string, string, string][] }) {
  const vars = (list: [string, string, string][]) =>
    list
      .map(
        ([bg, fg, off], i) =>
          `--studio-tile-${i + 1}:${bg};--studio-tile-${i + 1}-fg:${fg};--studio-tile-${i + 1}-off:${off};`
      )
      .join('');
  return `html[data-palette='${id}']{${vars(t.light)}}html[data-palette='${id}'].dark{${vars(t.dark)}}`;
}
