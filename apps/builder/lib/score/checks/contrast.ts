import { resolvePalette } from '@portfolioforge/engine';
import { CONTRAST_PAIRS, contrast as ratio } from '@portfolioforge/themes';
import type { Check } from '../types';

const MODES = ['light', 'dark'] as const;

/**
 * Own colours (look.palette kind custom) whose text falls under the contrast rules (docs/tokens.md), in light
 * or dark: the visitor can switch both. Checked on the colours the theme draws, after it has moved them toward
 * black or white. Part colours (look.colors) are left out: the theme always moves their text until it passes.
 */
export const contrast: Check = {
  id: 'contrast',
  category: 'design',
  run: (config) => {
    if (typeof config.look.palette === 'string') return [];
    const palette = resolvePalette(config);
    const low = MODES.filter((m) => CONTRAST_PAIRS.some(([a, b, min]) => ratio(palette[m][a], palette[m][b]) < min));
    return low.length
      ? [
          {
            id: 'contrast-palette',
            message: `Some text on your own colours is hard to read in ${low.join(' and ')} mode. Pick a lighter or darker accent.`,
            weight: 4,
            path: 'look.palette',
            skill: 'improve-contrast'
          }
        ]
      : [];
  }
};
