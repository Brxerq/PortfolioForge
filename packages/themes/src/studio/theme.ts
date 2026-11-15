import { paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette } from '../classic/theme';
import type { Theme } from '../types';
import { customTiles, STUDIO_PALETTES, STUDIO_TILES, tileCss } from './palettes';
import { StudioDivider, StudioShell } from './shell';

const long = (hex: string) =>
  (hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex).toLowerCase();

/** A bold bento board: solid colour tiles, thick outlines, hard shadows, poster type, stickers and a marquee. */
export const studio: Theme = {
  id: 'studio',
  label: 'Studio',
  palettes: STUDIO_PALETTES.map((p) => ({
    id: p.id,
    label: p.name,
    light: contractTokens(p, 'light'),
    dark: contractTokens(p, 'dark')
  })) as Theme['palettes'],
  // All self-hosted (studio/fonts.ts, classic/fonts.ts). The body is Inter in each.
  fonts: [
    { id: 'default', label: 'Bricolage Grotesque' },
    { id: 'archivo', label: 'Archivo' },
    { id: 'grotesk', label: 'Space Grotesk' }
  ],
  defaults: {
    look: {
      mode: 'light',
      radius: 'round',
      density: 'comfortable',
      width: 'wide',
      style: {
        button: 'brutal',
        buttonHover: 'lift',
        card: 'shadow',
        tag: 'pill',
        entrance: 'zoom',
        iconHover: 'pop',
        avatar: 'rounded',
        avatarRing: 'solid',
        background: 'flat'
      }
    },
    decor: {},
    chrome: { footer: 'none', dock: 'none', separator: 'none' }
  },
  // Every palette's rules and tiles, so a visitor can switch without a reload.
  css: STUDIO_PALETTES.map((p) => paletteCss(p) + tileCss(p.id, STUDIO_TILES[p.id]!)).join(''),
  customPalette: (base, accent) => {
    const p = customClassicPalette(base, accent);
    return {
      palette: { id: 'custom', label: p.name, light: contractTokens(p, 'light'), dark: contractTokens(p, 'dark') },
      css: paletteCss(p) + tileCss('custom', customTiles(p, long(base), long(accent)))
    };
  },
  Shell: StudioShell,
  Divider: StudioDivider
};
