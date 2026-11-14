import { StripeSeparator } from '../classic/separator';
import { ClassicShell } from '../classic/shell';
import type { Theme } from '../types';

// The Studio theme. It starts with Classic's colours, page shell and divider, so its page draws at once.
// Then give it its own palettes, font pairs, `css` and `Shell` (see types.ts and terminal/ for an example).
export const studio: Theme = {
  id: 'studio',
  label: 'Studio',
  palettes: [
    {
      id: 'default',
      label: 'Default',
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
    }
  ],
  fonts: [{ id: 'default', label: 'Inter' }],
  defaults: { look: {}, decor: {}, chrome: {} },
  Shell: ClassicShell,
  Divider: StripeSeparator
};
