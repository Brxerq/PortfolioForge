import { ramp, type Palette } from '../classic/palettes';

/**
 * Forge colours, in the same shape as Classic's palettes (the section kit reads the same variables).
 * Dark is a forge at night: black frame, cool steel surfaces, a hot metal for what is lit. Light is the
 * same workshop by day. The first is the default. Every palette here is original to this repo.
 */
export const FORGE_PALETTES: [Palette, ...Palette[]] = [
  {
    id: 'ember',
    name: 'Ember',
    source: 'PortfolioForge',
    note: 'Steel and ember: ivory text, orange heat.',
    accent: ramp('#ff9a2e', '#f2f0eb', '#08090b'),
    light: {
      background: '#f2f0eb',
      foreground: '#16181d',
      border: '#d6d3cb',
      muted: '#e7e4dc',
      mutedForeground: '#53565f',
      popover: '#faf9f6',
      popoverForeground: '#16181d',
      info: '#9a5d08',
      link: '#9c3f08',
      linkHover: '#742e05'
    },
    dark: {
      background: '#08090b',
      foreground: '#f6f2ea',
      border: '#1d2028',
      muted: '#111318',
      mutedForeground: '#9da1ab',
      popover: '#0e1014',
      popoverForeground: '#f6f2ea',
      info: '#ffd9a3',
      link: '#ff9a2e',
      linkHover: '#ffbd73'
    }
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    source: 'PortfolioForge',
    note: 'Blued steel: cold blue light on black.',
    accent: ramp('#6f8fd6', '#eff1f5', '#07080c'),
    light: {
      background: '#eff1f5',
      foreground: '#141824',
      border: '#d1d6e0',
      muted: '#e3e7ee',
      mutedForeground: '#4f5668',
      popover: '#f8f9fb',
      popoverForeground: '#141824',
      info: '#9a5d08',
      link: '#2b4c8c',
      linkHover: '#1d3566'
    },
    dark: {
      background: '#07080c',
      foreground: '#eef1f8',
      border: '#1b2030',
      muted: '#10131b',
      mutedForeground: '#9aa2b5',
      popover: '#0c0f15',
      popoverForeground: '#eef1f8',
      info: '#ffd9a3',
      link: '#8fb0ee',
      linkHover: '#b8cdf6'
    }
  },
  {
    id: 'verdigris',
    name: 'Verdigris',
    source: 'PortfolioForge',
    note: 'Old copper gone green: a mint glow on black.',
    accent: ramp('#3ddc84', '#eff2ef', '#070908'),
    light: {
      background: '#eff2ef',
      foreground: '#131a16',
      border: '#d0d8d2',
      muted: '#e2e8e3',
      mutedForeground: '#4d5a52',
      popover: '#f8faf8',
      popoverForeground: '#131a16',
      info: '#9a5d08',
      link: '#17703f',
      linkHover: '#0f5130'
    },
    dark: {
      background: '#070908',
      foreground: '#eef3ee',
      border: '#1b221e',
      muted: '#101512',
      mutedForeground: '#97a39b',
      popover: '#0c100e',
      popoverForeground: '#eef3ee',
      info: '#ffd9a3',
      link: '#3ddc84',
      linkHover: '#8aeab4'
    }
  }
];
