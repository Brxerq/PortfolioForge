import { describe, expect, it } from 'vitest';
import { contrast } from './contrast';
import { themes } from './index';
import { partBackdrops, partColorCss, partInk, sectionAccentCss } from './part-colors';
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

  it('gives letters (--part-on) that pass AA on the part ink, for a theme that fills the part with it', () => {
    for (const pick of HARD) {
      const css = partColorCss({ button: pick }, themes.studio!.palettes);
      for (const rule of css.split('}').filter(Boolean)) {
        const ink = rule.match(/--foreground:(#[0-9a-f]{6})/)![1]!;
        const on = rule.match(/--part-on:(#[0-9a-f]{6})/)![1]!;
        expect(contrast(on, ink), `${pick} ${rule.split('{')[0]}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("a section's plain-word ink (--section-ink) passes AA on its palette's pages, and red stays red on a dark page", () => {
    for (const theme of Object.values(themes))
      for (const pick of HARD) {
        const css = sectionAccentCss('hero', pick, theme.palettes);
        expect(css.match(/^[^{]+\{[^}]*--section-ink:#[0-9a-f]{6}/), 'the ink for every palette').not.toBeNull();
        for (const p of theme.palettes)
          for (const mode of ['light', 'dark'] as const) {
            const at = `html[data-palette='${p.id}']${mode === 'dark' ? '.dark' : ':not(.dark)'} .pf-section:where(#hero){`;
            const ink = css.split(at)[1]!.match(/--section-ink:(#[0-9a-f]{6})/)![1]!;
            for (const bg of [p[mode].bg, p[mode].surface, p[mode]['surface-2']])
              expect(contrast(ink, bg), `${theme.id} ${p.id} ${pick} ${mode} on ${bg}`).toBeGreaterThanOrEqual(4.5);
          }
      }
    const css = sectionAccentCss('hero', '#dc2626', themes.classic!.palettes);
    const at = `html[data-palette='${themes.classic!.palettes[0]!.id}'].dark .pf-section:where(#hero){--section-ink:#`;
    const [r, g, b] = css
      .split(at)[1]!
      .match(/^(..)(..)(..)/)!
      .slice(1)
      .map((h) => parseInt(h, 16));
    expect(r! - Math.max(g!, b!)).toBeGreaterThan(80);
  });

  it("a tag on a section's own fill (--section-fill-chip, Studio) keeps the fill's letters AA in light and dark", () => {
    for (const pick of ['#ff0000', '#00a86b', '#888888', ...HARD]) {
      const css = sectionAccentCss('projects', pick, themes.studio!.palettes);
      const rules = css.split('}').filter((r) => r.includes('--section-fill-chip'));
      // One for light, one for dark.
      expect(rules.length, pick).toBeGreaterThanOrEqual(2);
      for (const rule of rules) {
        const fill = rule.match(/--section-fill:(#[0-9a-f]{6})/)![1]!;
        const on = rule.match(/--section-fill-on:(#[0-9a-f]{6})/)![1]!;
        const chip = rule.match(/--section-fill-chip:(#[0-9a-f]{6})/)![1]!;
        expect(contrast(on, chip), `${pick}: ${on} on ${chip}`).toBeGreaterThanOrEqual(4.5);
        expect(chip, pick).not.toBe(fill);
      }
    }
  });
});
