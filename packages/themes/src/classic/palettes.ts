/**
 * Colour palettes a visitor can pick on the Classic page (components/shared/palette-switch.tsx).
 * The engine inlines their rules with the token CSS and sets the saved one before the first paint.
 * Each palette fills the same tokens as classic.css, once for light and once for dark.
 * Colours come from the palette's own source. A value made with mix() is marked "derived";
 * it is a palette colour moved toward the text or background colour until it passes WCAG AA.
 */

export type Mode = {
  background: string;
  foreground: string;
  border: string;
  muted: string;
  mutedForeground: string;
  popover: string;
  popoverForeground: string;
  /** The amber of "now" and "home": the dots, the prism rim, the frame squares. */
  info: string;
  link: string;
  linkHover: string;
};

export type Palette = {
  id: string;
  name: string;
  source: string;
  /** What the palette is, and which colours were derived. */
  note: string;
  /** --colors-accent-50 to -900. */
  accent: string[];
  light: Mode;
  dark: Mode;
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Moves `a` toward `b` by `t` (0 to 1), in sRGB. */
export const mix = (a: string, b: string, t: number) =>
  '#' +
  rgb(a)
    .map((x, i) =>
      Math.round(x + (rgb(b)[i]! - x) * t)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
/** A ten-step scale around one colour, for palettes that publish a single accent. */
export const ramp = (accent: string, light: string, dark: string) => [
  mix(accent, light, 0.92),
  mix(accent, light, 0.84),
  mix(accent, light, 0.68),
  mix(accent, light, 0.45),
  mix(accent, light, 0.22),
  accent,
  mix(accent, dark, 0.2),
  mix(accent, dark, 0.4),
  mix(accent, dark, 0.6),
  mix(accent, dark, 0.78)
];

export const PALETTES: Palette[] = [
  {
    id: 'radix',
    name: 'Radix Indigo',
    source: 'https://www.radix-ui.com/colors',
    note: 'Indigo and slate scales, steps 1 to 12. Amber 9 and 11 for "now".',
    accent: [
      '#f7f9ff',
      '#edf2fe',
      '#d2deff',
      '#abbdf9',
      '#8da4ef',
      '#3e63dd',
      '#3358d4',
      '#3a5bc7',
      '#1f2d5c',
      '#11131f'
    ],
    light: {
      background: '#fcfcfd',
      foreground: '#1c2024',
      border: '#d9d9e0',
      muted: '#f0f0f3',
      mutedForeground: '#60646c',
      popover: '#f9f9fb',
      popoverForeground: '#1c2024',
      info: '#ab6400',
      link: '#3a5bc7',
      linkHover: '#1f2d5c'
    },
    dark: {
      background: '#111113',
      foreground: '#edeef0',
      border: '#363a3f',
      muted: '#212225',
      mutedForeground: '#b0b4ba',
      popover: '#18191b',
      popoverForeground: '#edeef0',
      info: '#ffc53d',
      link: '#9eb1ff',
      linkHover: '#d6e1ff'
    }
  },
  {
    id: 'tailwind',
    name: 'Tailwind Emerald',
    source: 'https://tailwindcss.com/docs/colors',
    note: 'Emerald on zinc, Tailwind v4 values. Amber 600 and 400 for "now". Tailwind has no official dark theme: the dark mode is zinc 950 to 700.',
    accent: [
      '#ecfdf5',
      '#d0fae5',
      '#a4f4cf',
      '#5ee9b5',
      '#00d492',
      '#00bc7d',
      '#009966',
      '#007a55',
      '#006045',
      '#004f3b'
    ],
    light: {
      background: '#fafafa',
      foreground: '#18181b',
      border: '#e4e4e7',
      muted: '#f4f4f5',
      mutedForeground: '#52525c',
      popover: '#ffffff',
      popoverForeground: '#18181b',
      info: '#e17100',
      link: '#007a55',
      linkHover: '#006045'
    },
    dark: {
      background: '#09090b',
      foreground: '#fafafa',
      border: '#3f3f46',
      muted: '#27272a',
      mutedForeground: '#9f9fa9',
      popover: '#18181b',
      popoverForeground: '#fafafa',
      info: '#ffb900',
      link: '#00d492',
      linkHover: '#5ee9b5'
    }
  },
  {
    id: 'catppuccin',
    name: 'Catppuccin',
    source: 'https://catppuccin.com/palette',
    note: 'Latte for light, Mocha for dark. Mauve accent, peach for "now". The accent scale, the light link hover and the light "now" colour are derived.',
    accent: ramp('#8839ef', '#eff1f5', '#11111b'),
    light: {
      background: '#eff1f5',
      foreground: '#4c4f69',
      border: '#ccd0da',
      muted: '#e6e9ef',
      mutedForeground: '#5c5f77',
      popover: '#eff1f5',
      popoverForeground: '#4c4f69',
      info: mix('#fe640b', '#4c4f69', 0.15),
      link: '#8839ef',
      linkHover: mix('#8839ef', '#4c4f69', 0.4)
    },
    dark: {
      background: '#1e1e2e',
      foreground: '#cdd6f4',
      border: '#45475a',
      muted: '#313244',
      mutedForeground: '#a6adc8',
      popover: '#181825',
      popoverForeground: '#cdd6f4',
      info: '#fab387',
      link: '#cba6f7',
      linkHover: '#f5c2e7'
    }
  },
  {
    id: 'nord',
    name: 'Nord',
    source: 'https://www.nordtheme.com/docs/colors-and-palettes',
    note: 'Snow Storm for light, Polar Night for dark, Frost blue accent, Aurora for "now". Nord has no official light theme. The accent scale, the light link, the dark muted text and the light "now" colour are derived.',
    accent: ramp('#5e81ac', '#eceff4', '#2e3440'),
    light: {
      background: '#eceff4',
      foreground: '#2e3440',
      border: '#d8dee9',
      muted: '#e5e9f0',
      mutedForeground: '#4c566a',
      popover: '#eceff4',
      popoverForeground: '#2e3440',
      info: mix('#d08770', '#2e3440', 0.3),
      link: mix('#5e81ac', '#2e3440', 0.3),
      linkHover: mix('#5e81ac', '#2e3440', 0.6)
    },
    dark: {
      background: '#2e3440',
      foreground: '#eceff4',
      border: '#4c566a',
      muted: '#434c5e',
      mutedForeground: mix('#d8dee9', '#2e3440', 0.15),
      popover: '#3b4252',
      popoverForeground: '#eceff4',
      info: '#ebcb8b',
      link: '#88c0d0',
      linkHover: '#8fbcbb'
    }
  },
  {
    id: 'rosepine',
    name: 'Rosé Pine',
    source: 'https://rosepinetheme.com/palette',
    note: 'Dawn for light, Main for dark. Rose accent, gold for "now". The accent scale, the borders, the muted text, the link and the "now" colour are derived.',
    accent: ramp('#d7827e', '#faf4ed', '#191724'),
    light: {
      background: '#faf4ed',
      foreground: '#464261',
      border: mix('#f2e9e1', '#9893a5', 0.35),
      muted: '#f2e9e1',
      mutedForeground: mix('#797593', '#464261', 0.6),
      popover: '#fffaf3',
      popoverForeground: '#464261',
      info: mix('#ea9d34', '#464261', 0.35),
      link: mix('#b4637a', '#464261', 0.3),
      linkHover: mix('#b4637a', '#464261', 0.6)
    },
    dark: {
      background: '#191724',
      foreground: '#e0def4',
      border: mix('#26233a', '#6e6a86', 0.5),
      muted: '#26233a',
      mutedForeground: mix('#908caa', '#e0def4', 0.15),
      popover: '#1f1d2e',
      popoverForeground: '#e0def4',
      info: '#f6c177',
      link: '#ebbcba',
      linkHover: mix('#ebbcba', '#e0def4', 0.5)
    }
  },
  {
    id: 'flexoki',
    name: 'Flexoki',
    source: 'https://stephango.com/flexoki',
    note: 'Paper and ink, extended orange scale as the accent, yellow for "now". The light colours use the 600 steps, the dark ones the 400 steps. Muted text is base 700 in light and base 400 in dark, one step stronger than the guide, to pass AA on the chips.',
    accent: [
      '#FFE7CE',
      '#FED3AF',
      '#F9AE77',
      '#EC8B49',
      '#DA702C',
      '#CB6120',
      '#BC5215',
      '#9D4310',
      '#71320D',
      '#40200D'
    ],
    light: {
      background: '#FFFCF0',
      foreground: '#100F0F',
      border: '#E6E4D9',
      muted: '#F2F0E5',
      mutedForeground: '#575653',
      popover: '#FFFCF0',
      popoverForeground: '#100F0F',
      info: '#AD8301',
      link: '#BC5215',
      linkHover: '#9D4310'
    },
    dark: {
      background: '#100F0F',
      foreground: '#CECDC3',
      border: '#343331',
      muted: '#282726',
      mutedForeground: '#9F9D96',
      popover: '#1C1B1A',
      popoverForeground: '#CECDC3',
      info: '#D0A215',
      link: '#DA702C',
      linkHover: '#EC8B49'
    }
  },
  {
    id: 'opencolor',
    name: 'Open Color Grape',
    source: 'https://yeun.github.io/open-color/',
    note: 'Gray and grape scales. Yellow for "now", darkened a little in light mode. Open Color has no official dark theme: the dark mode is gray 9 to 7.',
    accent: [
      '#f8f0fc',
      '#f3d9fa',
      '#eebefa',
      '#e599f7',
      '#da77f2',
      '#cc5de8',
      '#be4bdb',
      '#ae3ec9',
      '#9c36b5',
      '#862e9c'
    ],
    light: {
      background: '#f8f9fa',
      foreground: '#212529',
      border: '#dee2e6',
      muted: '#f1f3f5',
      mutedForeground: '#495057',
      popover: '#ffffff',
      popoverForeground: '#212529',
      info: mix('#e67700', '#212529', 0.15),
      link: '#9c36b5',
      linkHover: '#862e9c'
    },
    dark: {
      background: '#212529',
      foreground: '#f1f3f5',
      border: '#495057',
      muted: '#343a40',
      mutedForeground: '#ced4da',
      popover: '#343a40',
      popoverForeground: '#f1f3f5',
      info: '#ffd43b',
      link: '#e599f7',
      linkHover: '#eebefa'
    }
  }
];

const modeCss = (m: Mode) =>
  `--link-color:${m.link};--link-hover-color:${m.linkHover};--background:${m.background};--foreground:${m.foreground};` +
  `--border:${m.border};--muted:${m.muted};--muted-foreground:${m.mutedForeground};--popover:${m.popover};` +
  `--popover-foreground:${m.popoverForeground};--info:${m.info};`;

/**
 * The heat ramp, mixed from the accent and the page. The rules are `html[data-palette='<id>']`, one step more
 * specific than the :root and .dark rules in classic.css, so they win without a later position.
 */
export const paletteCss = (p: Palette) => {
  const a = (step: number) => `var(--colors-accent-${step})`;
  const heat = (mode: 'light' | 'dark') =>
    mode === 'light'
      ? `--heat-1:color-mix(in oklab,${a(300)} 45%,var(--background));--heat-2:color-mix(in oklab,${a(400)} 85%,var(--background));--heat-3:${a(500)};--heat-4:${a(800)};`
      : `--heat-1:color-mix(in oklab,${a(500)} 30%,var(--background));--heat-2:color-mix(in oklab,${a(500)} 70%,var(--background));--heat-3:${a(400)};--heat-4:${a(100)};`;
  const scale = p.accent.map((c, i) => `--colors-accent-${i ? i * 100 : 50}:${c};`).join('');
  return (
    `html[data-palette='${p.id}']{${scale}${modeCss(p.light)}${heat('light')}}` +
    `html[data-palette='${p.id}'].dark{${modeCss(p.dark)}${heat('dark')}}`
  );
};
