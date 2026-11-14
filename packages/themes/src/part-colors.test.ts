import { describe, expect, it } from 'vitest';
import { contrast } from './contrast';
import { themes } from './index';
import { partBackdrops, partColorCss, partInk } from './part-colors';
import type { Palette } from './types';

const HARD = ['#ffff00', '#808080', '#ffffff', '#000000', '#2e5ce6', '#f0f', '#0f1428'];

describe('part colours', () => {
  const pass = (palettes: Palette[], label: string) => {
    for (const pick of HARD)
      for (const mode of ['light', 'dark'] as const) {
        const ink = partInk(pick, palettes, mode);
        for (const bg of partBackdrops(pick, palettes, mode))
          expect(contrast(ink, bg), `${label} ${pick} ${mode} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
  };
  for (const theme of Object.values(themes)) {
    it(`${theme.id}: a part's text passes AA on every palette, its glass, soft and highlight fills`, () => {
      pass(theme.palettes, theme.id);
      // With own colours the visitor cannot switch, so only the own palette counts. A theme without own colours
      // (customPalette is optional) refuses them in validate.
      if (theme.customPalette) pass([theme.customPalette('#2d6a4f', '#e76f51').palette], `${theme.id} own`);
    });
  }

  it("a part's text passes AA on the palettes of every theme a visitor can switch to (look.visitorThemes)", () => {
    const all = Object.values(themes).flatMap((t) => t.palettes);
    pass(all, 'all themes');
    pass([themes.classic!.customPalette!('#2d6a4f', '#e76f51').palette, ...themes.forge!.palettes], 'own and forge');
  });

  it('lists the page colours of every palette among the backdrops', () => {
    const all = partBackdrops('#808080', themes.classic!.palettes, 'dark');
    for (const p of themes.classic!.palettes) expect(all).toContain(p.dark.surface.toLowerCase());
  });

  it('writes rules only for the parts that have a colour, for light and dark', () => {
    const css = partColorCss({ button: '#abc' }, themes.classic!.palettes);
    expect(css).toContain('[data-classic] .pf-btn{');
    expect(css).toContain('.dark [data-classic] .pf-btn{');
    expect(css).not.toContain('tag');
    expect(partColorCss({}, themes.classic!.palettes)).toBe('');
  });
});
