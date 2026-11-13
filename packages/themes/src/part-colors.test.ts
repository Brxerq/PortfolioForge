import { describe, expect, it } from 'vitest';
import { contrast } from './contrast';
import { themes } from './index';
import { partColorCss, partInk } from './part-colors';

const HARD = ['#ffff00', '#808080', '#ffffff', '#000000', '#2e5ce6', '#f0f', '#0f1428'];

describe('part colours', () => {
  for (const theme of Object.values(themes)) {
    it(`${theme.id}: the text of a part with its own colour passes AA on every palette`, () => {
      for (const pick of HARD)
        for (const mode of ['light', 'dark'] as const) {
          const ink = partInk(pick, theme.palettes, mode);
          for (const p of theme.palettes)
            for (const bg of [p[mode].bg, p[mode].surface, p[mode]['surface-2']])
              expect(contrast(ink, bg), `${pick} ${mode} ${p.id}`).toBeGreaterThanOrEqual(4.5);
        }
    });
  }

  it('writes rules only for the parts that have a colour, for light and dark', () => {
    const css = partColorCss({ button: '#abc' }, themes.classic!.palettes);
    expect(css).toContain('[data-classic] .pf-btn{');
    expect(css).toContain('.dark [data-classic] .pf-btn{');
    expect(css).not.toContain('tag');
    expect(partColorCss({}, themes.classic!.palettes)).toBe('');
  });
});
