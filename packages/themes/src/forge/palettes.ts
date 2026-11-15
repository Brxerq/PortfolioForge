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
    accent: ramp('#ff9a2e', '#eef1f5', '#070910'),
    light: {
      background: '#eef1f5',
      foreground: '#16181d',
      border: '#d2d7df',
      muted: '#e2e6ed',
      mutedForeground: '#53565f',
      popover: '#f8f9fb',
      popoverForeground: '#16181d',
      info: '#9a5d08',
      link: '#9c3f08',
      linkHover: '#742e05'
    },
    dark: {
      background: '#070910',
      foreground: '#f6f2ea',
      border: '#1b202b',
      muted: '#0f131b',
      mutedForeground: '#9da1ab',
      popover: '#0d1018',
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
  },
  {
    id: 'gold',
    name: 'Gold',
    source: 'PortfolioForge',
    note: 'Cast gold: warm cream text, a gold glow.',
    accent: ramp('#f2c14e', '#f6f1e3', '#0b0a07'),
    light: {
      background: '#f6f1e3',
      foreground: '#1d1a12',
      border: '#dccfae',
      muted: '#ece4cf',
      mutedForeground: '#5a5240',
      popover: '#fbf8ef',
      popoverForeground: '#1d1a12',
      info: '#7a5a00',
      link: '#735300',
      linkHover: '#523b00'
    },
    dark: {
      background: '#0b0a07',
      foreground: '#fbf3dc',
      border: '#2a2416',
      muted: '#15130d',
      mutedForeground: '#aaa38f',
      popover: '#121008',
      popoverForeground: '#fbf3dc',
      info: '#ffe7a3',
      link: '#f2c14e',
      linkHover: '#ffd97f'
    }
  },
  {
    id: 'silver',
    name: 'Silver',
    source: 'PortfolioForge',
    note: 'Polished silver: cool white light on blue-black.',
    accent: ramp('#c6d4ea', '#eff1f4', '#08090c'),
    light: {
      background: '#eff1f4',
      foreground: '#14171c',
      border: '#d0d5dd',
      muted: '#e3e7ec',
      mutedForeground: '#4c5461',
      popover: '#f8f9fb',
      popoverForeground: '#14171c',
      info: '#4a5568',
      link: '#3f5170',
      linkHover: '#2b3a54'
    },
    dark: {
      background: '#08090c',
      foreground: '#f2f5fa',
      border: '#1f232b',
      muted: '#111419',
      mutedForeground: '#a5adba',
      popover: '#0e1116',
      popoverForeground: '#f2f5fa',
      info: '#eaf0f8',
      link: '#c6d4ea',
      linkHover: '#e3ebf7'
    }
  },
  {
    id: 'bronze',
    name: 'Bronze',
    source: 'PortfolioForge',
    note: 'Bronze: a brown-orange glow on warm black.',
    accent: ramp('#dc9658', '#f5efe8', '#0b0908'),
    light: {
      background: '#f5efe8',
      foreground: '#1f150e',
      border: '#dccbb9',
      muted: '#ebe1d5',
      mutedForeground: '#5d4b3c',
      popover: '#fbf7f2',
      popoverForeground: '#1f150e',
      info: '#8a4b1c',
      link: '#8c4a1a',
      linkHover: '#66340f'
    },
    dark: {
      background: '#0b0908',
      foreground: '#f6ebe0',
      border: '#2a201a',
      muted: '#16110e',
      mutedForeground: '#aa9d90',
      popover: '#120e0b',
      popoverForeground: '#f6ebe0',
      info: '#f4c59c',
      link: '#dc9658',
      linkHover: '#f0b583'
    }
  }
];
