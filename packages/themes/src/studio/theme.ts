import { paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette } from '../classic/theme';
import type { Theme } from '../types';
import { customHeat, customTiles, HEAT, STUDIO_PALETTES, STUDIO_TILES, tileCss } from './palettes';
import { StudioDivider, StudioShell } from './shell';

const long = (hex: string) =>
  (hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex).toLowerCase();

const COUNTS = { three: 3, four: 4, five: 5, six: 6 } as const;

/**
 * The print run: every other section is a whole field of the next ink (themeOptions.studio.tiles says how many inks
 * the run uses), the ones between are the paper. A field re-points the page colours in studio.css.
 */
export const fieldCss = Object.entries(COUNTS)
  .map(([name, n]) => {
    const on = name === 'four' ? `:is([data-opt-tiles='four'], :not([data-opt-tiles]))` : `[data-opt-tiles='${name}']`;
    return Array.from(
      { length: n },
      (_, j) =>
        `html[data-theme='studio']${on} [data-studio] .pf-section:nth-of-type(${2 * n}n+${2 * j + 1}){` +
        `--st-fill:var(--studio-tile-${j + 1});--st-on:var(--studio-tile-${j + 1}-fg);--st-off:var(--studio-tile-${j + 1}-off)}`
    ).join('');
  })
  .join('');

/** A print studio's run of posters: whole fields of flat ink, the name set as wide as the page, no outlines or shadows. */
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
      style: {
        button: 'solid',
        buttonHover: 'none',
        card: 'lines',
        tag: 'solid',
        entrance: 'slide',
        iconHover: 'none',
        avatar: 'square',
        avatarRing: 'none',
        nodes: 'none',
        background: 'flat'
      }
    },
    decor: { frame: { variant: 'none', intensity: 50, color: 'accent' } },
    chrome: { footer: 'none', dock: 'none', separator: 'none' }
  },
  // Every palette's rules and tiles, so a visitor can switch without a reload.
  css: STUDIO_PALETTES.map((p) => paletteCss(p) + tileCss(p.id, STUDIO_TILES[p.id]!, HEAT[p.id]!)).join('') + fieldCss,
  customPalette: (base, accent) => {
    const p = customClassicPalette(base, accent);
    return {
      palette: { id: 'custom', label: p.name, light: contractTokens(p, 'light'), dark: contractTokens(p, 'dark') },
      css: paletteCss(p) + tileCss('custom', customTiles(p, long(base), long(accent)), customHeat(p, long(accent)))
    };
  },
  Shell: StudioShell,
  Divider: StudioDivider
};
