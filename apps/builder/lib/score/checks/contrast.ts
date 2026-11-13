import { resolvePalette } from '@portfolioforge/engine';
import {
  CONTRAST_PAIRS,
  contrast as ratio,
  getTheme,
  partBackdrops,
  partInk,
  type ColorPart
} from '@portfolioforge/themes';
import type { Check, Suggestion } from '../types';

const MODES = ['light', 'dark'] as const;
const PARTS: Record<ColorPart, string> = {
  avatarRing: 'avatar ring',
  button: 'button',
  tag: 'tag',
  title: 'title'
};

/**
 * Own colours whose text falls under the contrast rules (docs/tokens.md), in light or dark: the visitor can
 * switch both. Checked on the colours the theme draws, after it has moved them toward black or white.
 */
export const contrast: Check = {
  id: 'contrast',
  category: 'design',
  run: (config) => {
    const out: Suggestion[] = [];
    const { look } = config;
    const own = typeof look.palette !== 'string';
    if (own) {
      const palette = resolvePalette(config);
      const low = MODES.filter((m) => CONTRAST_PAIRS.some(([a, b, min]) => ratio(palette[m][a], palette[m][b]) < min));
      if (low.length)
        out.push({
          id: 'contrast-palette',
          message: `Some text on your own colours is hard to read in ${low.join(' and ')} mode. Pick a lighter or darker accent.`,
          weight: 4,
          path: 'look.palette',
          skill: 'improve-contrast'
        });
    }
    // The canvas colour draws no text.
    const palettes = own ? [resolvePalette(config)] : getTheme(look.theme).palettes;
    for (const part of Object.keys(PARTS) as ColorPart[]) {
      const pick = look.colors?.[part];
      if (!pick) continue;
      const low = MODES.some((m) => {
        const ink = partInk(pick, palettes, m);
        return partBackdrops(pick, palettes, m).some((bg) => ratio(ink, bg) < 4.5);
      });
      if (low)
        out.push({
          id: `contrast-${part}`,
          message: `Your ${PARTS[part]} colour is hard to read. Pick a lighter or darker one.`,
          weight: 3,
          path: `look.colors.${part}`,
          skill: 'improve-contrast'
        });
    }
    return out;
  }
};
