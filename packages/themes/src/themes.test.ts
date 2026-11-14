import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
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

describe('Classic own colours', () => {
  const build = themes.classic!.customPalette!;
  // Pale, dark, saturated and grey inputs, plus the short #abc form.
  const inputs: [string, string][] = [
    ['#ffffff', '#ffff00'],
    ['#000000', '#000080'],
    ['#ff0000', '#00ff00'],
    ['#64748b', '#2e5ce6'],
    ['#abc', '#f0f']
  ];
  for (const [base, accent] of inputs) {
    for (const mode of ['light', 'dark'] as const) {
      it.each(CONTRAST_PAIRS)(`${base}/${accent} ${mode}: %s on %s passes %d:1`, (fg, bg, min) => {
        const t = build(base, accent).palette[mode];
        expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(min);
      });
    }
  }
  it('writes rules for data-palette="custom"', () => {
    expect(build('#64748b', '#2e5ce6').css).toContain("html[data-palette='custom']");
  });
});

// The token rule (docs/tokens.md) for every theme folder but Classic's, which holds the shared kit: no raw colour
// and no px font size in a theme's styles or markup. Palettes (palettes.ts, theme.ts) are where colours live.
describe('theme folders use tokens only', () => {
  // Each entry is a raw value allowed in one file, with its reason.
  const EXEMPT: [file: string, value: string, reason: string][] = [
    ['terminal/terminal.css', 'rgb(0 0 0 / 0.1)', 'scanline shade: black in every palette and mode'],
    ['terminal/terminal.css', 'rgb(0 0 0 / 0.45)', 'tube vignette: black in every palette and mode'],
    ['forge/forge.css', 'rgb(0 0 0 / 0.6)', 'stage vignette: black in every palette and mode']
  ];
  const here = import.meta.dirname;
  const files = Object.keys(themes)
    .filter((id) => id !== 'classic')
    .flatMap((id) =>
      readdirSync(join(here, id), { recursive: true, encoding: 'utf8' })
        .filter((f) => /\.(css|tsx)$/.test(f))
        .map((f) => `${id}/${f.replace(/\\/g, '/')}`)
    );
  it.each(files)('%s', (file) => {
    let src = readFileSync(join(here, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [f, value] of EXEMPT) if (f === file) src = src.replaceAll(value, '');
    expect(src).not.toMatch(/#[0-9a-f]{3,8}\b(?![\w-])/i);
    expect(src).not.toMatch(/\b(rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i);
    expect(src).not.toMatch(/font-size:\s*[\d.]+px/i);
  });
});
