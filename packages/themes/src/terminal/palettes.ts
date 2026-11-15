import { ramp, type Palette } from '../classic/palettes';

/**
 * Terminal colour schemes, in the same shape as Classic's palettes (the section kit reads the same variables).
 * Dark is the screen of a terminal; light is the same scheme printed on paper. The first is the default.
 * Phosphor, Amber and Ice are original to this repo; Gruvbox and Dracula follow those published (MIT) schemes.
 */
export const TERMINAL_PALETTES: [Palette, ...Palette[]] = [
  {
    id: 'phosphor',
    name: 'Phosphor',
    source: 'PortfolioForge',
    note: 'Green phosphor on a tube black; light is the same on printer paper.',
    accent: ramp('#8db33a', '#f4f1e6', '#090b09'),
    light: {
      background: '#f4f1e6',
      foreground: '#1d2a14',
      border: '#d3cdb8',
      muted: '#e9e5d6',
      mutedForeground: '#55573f',
      popover: '#fbf9f1',
      popoverForeground: '#1d2a14',
      info: '#9a5d08',
      link: '#3d6b12',
      linkHover: '#2a4d0b'
    },
    dark: {
      background: '#090b09',
      foreground: '#e0cfa6',
      border: '#232922',
      muted: '#141814',
      mutedForeground: '#a39780',
      popover: '#0f120f',
      popoverForeground: '#e0cfa6',
      info: '#f2c15a',
      link: '#c3e06b',
      linkHover: '#e3ee6e'
    }
  },
  {
    id: 'amber',
    name: 'Amber',
    source: 'PortfolioForge',
    note: 'Amber phosphor; light is brown ink on cream.',
    accent: ramp('#d9952f', '#fbf5e9', '#0d0a05'),
    light: {
      background: '#fbf5e9',
      foreground: '#3a2205',
      border: '#e3d2b0',
      muted: '#f1e6cf',
      mutedForeground: '#74501f',
      popover: '#fffaf0',
      popoverForeground: '#3a2205',
      info: '#a14a07',
      link: '#8a4f00',
      linkHover: '#5f3600'
    },
    dark: {
      background: '#0d0a05',
      foreground: '#ffbe5c',
      border: '#2e2416',
      muted: '#1a140b',
      mutedForeground: '#c99a5c',
      popover: '#15100a',
      popoverForeground: '#ffbe5c',
      info: '#ffd479',
      link: '#ffd27a',
      linkHover: '#ffe3a8'
    }
  },
  {
    id: 'ice',
    name: 'Ice',
    source: 'PortfolioForge',
    note: 'Cold cyan on blue-black; light is teal ink on grey-blue paper.',
    accent: ramp('#2aa7c4', '#eef4f6', '#06090d'),
    light: {
      background: '#eef4f6',
      foreground: '#0b2430',
      border: '#c7d6dd',
      muted: '#dfe9ee',
      mutedForeground: '#475f6b',
      popover: '#f8fbfc',
      popoverForeground: '#0b2430',
      info: '#9a5d08',
      link: '#0b6479',
      linkHover: '#07465a'
    },
    dark: {
      background: '#06090d',
      foreground: '#cfe6f0',
      border: '#1a2733',
      muted: '#0f171f',
      mutedForeground: '#8eacbb',
      popover: '#0b1118',
      popoverForeground: '#cfe6f0',
      info: '#f2c15a',
      link: '#6fd3e8',
      linkHover: '#a6e7f3'
    }
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox',
    source: 'https://github.com/morhetz/gruvbox',
    note: 'Gruvbox dark hard and light; the light green and yellow are darkened to pass AA.',
    accent: ramp('#98971a', '#fbf1c7', '#1d2021'),
    light: {
      background: '#fbf1c7',
      foreground: '#3c3836',
      border: '#d5c4a1',
      muted: '#f2e5bc',
      mutedForeground: '#665c54',
      popover: '#f9f5d7',
      popoverForeground: '#3c3836',
      info: '#9a5d08',
      link: '#5f5c0a',
      linkHover: '#3f3d06'
    },
    dark: {
      background: '#1d2021',
      foreground: '#ebdbb2',
      border: '#3c3836',
      muted: '#282828',
      mutedForeground: '#bdae93',
      popover: '#282828',
      popoverForeground: '#ebdbb2',
      info: '#fabd2f',
      link: '#b8bb26',
      linkHover: '#d5d84a'
    }
  },
  {
    id: 'dracula',
    name: 'Dracula',
    source: 'https://draculatheme.com/spec',
    note: 'Dracula dark and its light sibling Alucard; the comment grey is lifted to pass AA as text.',
    accent: ramp('#bd93f9', '#fffbeb', '#282a36'),
    light: {
      background: '#fffbeb',
      foreground: '#1f1f1f',
      border: '#cfcfde',
      muted: '#f2eedb',
      mutedForeground: '#5c568f',
      popover: '#fffdf5',
      popoverForeground: '#1f1f1f',
      info: '#846e15',
      link: '#644ac9',
      linkHover: '#4a32a8'
    },
    dark: {
      background: '#282a36',
      foreground: '#f8f8f2',
      border: '#44475a',
      muted: '#21222c',
      mutedForeground: '#a9b1d6',
      popover: '#21222c',
      popoverForeground: '#f8f8f2',
      info: '#f1fa8c',
      link: '#bd93f9',
      linkHover: '#d6bcff'
    }
  }
];

/**
 * Six text colours per scheme, as on a terminal's colour table (red, orange, yellow, green, cyan, magenta).
 * terminal.css gives each tag one in turn. A custom palette has none: tags fall back to the link colour.
 */
export const TERMINAL_INKS: Record<string, { light: string[]; dark: string[] }> = {
  phosphor: {
    light: ['#a3361f', '#8f4f06', '#6d6200', '#1f6b52', '#1a6660', '#8a3a5c'],
    dark: ['#ff8272', '#ffa05c', '#f2c15a', '#7fd6a4', '#7fcfc4', '#e58fb0']
  },
  amber: {
    light: ['#9c3a12', '#8a4b00', '#735600', '#7a5200', '#80470f', '#953f2b'],
    dark: ['#ff8a66', '#ffb04f', '#ffd47e', '#f2c46e', '#e9b75e', '#ffad8a']
  },
  ice: {
    light: ['#a8322f', '#8f4a08', '#6a5d00', '#0e6b55', '#0b6479', '#6a3fb0'],
    dark: ['#ff8f8f', '#ffb070', '#e9df7a', '#6fe0c0', '#6fd3e8', '#c4a6ff']
  },
  gruvbox: {
    light: ['#9d0006', '#af3a03', '#7d5a00', '#3a6b4c', '#076678', '#8f3f71'],
    dark: ['#ff6650', '#fe8019', '#fabd2f', '#8ec07c', '#83a598', '#d3869b']
  },
  dracula: {
    light: ['#b5321f', '#a34d14', '#735f0f', '#14710a', '#036a96', '#a3144d'],
    dark: ['#ff5555', '#ffb86c', '#f1fa8c', '#50fa7b', '#8be9fd', '#ff79c6']
  }
};

/** The activity graph's three middle steps (screen to lime), where a scheme has its own; others mix them. */
export const TERMINAL_HEAT: Record<string, { light: string[]; dark: string[] }> = {
  phosphor: {
    light: ['#d9e6b8', '#a3c97a', '#5f9a35'],
    dark: ['#1f4435', '#2f7a52', '#86c95f']
  }
};

/** The inks as CSS variables, --term-ink-1 to -6 (and --term-heat-1 to -3), for light and dark. */
export const inkCss = (id: string) => {
  const inks = TERMINAL_INKS[id];
  if (!inks) return '';
  const heat = TERMINAL_HEAT[id];
  const vars = (list: string[], steps: string[] = []) =>
    list.map((c, i) => `--term-ink-${i + 1}:${c};`).join('') +
    steps.map((c, i) => `--term-heat-${i + 1}:${c};`).join('');
  return `html[data-palette='${id}']{${vars(inks.light, heat?.light)}}html[data-palette='${id}'].dark{${vars(inks.dark, heat?.dark)}}`;
};
