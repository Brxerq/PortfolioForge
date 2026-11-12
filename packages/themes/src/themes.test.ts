import { describe, expect, it } from 'vitest';
import { COLOR_TOKENS, CONTRAST_PAIRS, contrast, themes } from './index';

describe('contrast', () => {
  it('matches known WCAG values', () => {
    expect(contrast('#000', '#fff')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });
});

for (const theme of Object.values(themes)) {
  for (const palette of theme.palettes) {
    for (const mode of ['light', 'dark'] as const) {
      describe(`${theme.id}/${palette.id}/${mode}`, () => {
        const t = palette[mode];
        it('defines every colour token', () => {
          expect(Object.keys(t).sort()).toEqual([...COLOR_TOKENS].sort());
        });
        it.each(CONTRAST_PAIRS)('%s on %s passes %d:1', (fg, bg, min) => {
          expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(min);
        });
      });
    }
  }
}
