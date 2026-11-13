import { ramp, type Palette } from '../classic/palettes';

/**
 * Terminal colour schemes, in the same shape as Classic's palettes (the section kit reads the same variables).
 * Dark is the screen of a terminal; light is the same scheme printed on paper. The first is the default.
 * Every scheme here is original to this repo.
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
  }
];
