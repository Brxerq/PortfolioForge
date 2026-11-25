import { paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette } from '../classic/theme';
import type { Theme } from '../types';
import { customHeat, customTiles, HEAT, STUDIO_PALETTES, STUDIO_TILES, tileCss } from './palettes';
import { StudioDivider, StudioShell } from './shell';

const long = (hex: string) =>
  (hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex).toLowerCase();

/** A poster wall: tiles of flat ink in a fixed order on the paper, the name set huge, moving strips of words. */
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
      radius: 'sharp',
      density: 'comfortable',
      width: 'wide',
      // The reference look: the strips run, and the tiles take all six inks in turn.
      themeOptions: { studio: { marquee: true, tiles: 'six' } },
      style: {
        button: 'classic',
        buttonHover: 'lift',
        card: 'lines',
        tag: 'solid',
        entrance: 'slide',
        iconHover: 'none',
        avatar: 'circle',
        avatarRing: 'spin',
        nodes: 'none',
        background: 'flat'
      }
    },
    decor: { frame: { variant: 'none', intensity: 50, color: 'accent' } },
    chrome: { footer: 'line', dock: 'none', separator: 'none' }
  },
  // Every palette's rules and tiles, so a visitor can switch without a reload.
  css: STUDIO_PALETTES.map((p) => paletteCss(p) + tileCss(p.id, STUDIO_TILES[p.id]!, HEAT[p.id]!)).join(''),
  customPalette: (base, accent) => {
    const p = customClassicPalette(base, accent);
    return {
      palette: { id: 'custom', label: p.name, light: contractTokens(p, 'light'), dark: contractTokens(p, 'dark') },
      css: paletteCss(p) + tileCss('custom', customTiles(p, long(base), long(accent)), customHeat(p, long(accent)))
    };
  },
  // No tag: Studio sets skills, products and tags as plain lines, never chips.
  parts: [
    'avatar',
    'avatarRing',
    'button',
    'buttonHover',
    'iconHover',
    'card',
    'title',
    'entrance',
    'nodes',
    'background',
    'canvas',
    'modeSwitch'
  ],
  Shell: StudioShell,
  Divider: StudioDivider,
  // Flat poster tiles: no glass. The rails and its own dock (none) draw nothing here.
  hide: { card: ['glass'], frame: ['rails'], dock: ['themed'] }
};
