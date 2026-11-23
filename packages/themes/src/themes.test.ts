import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Chrome, Decor, STYLE_OPTIONS } from '@portfolioforge/schema';
import { COLOR_TOKENS, CONTRAST_PAIRS, contrast, offered, themes, type TokenExempt } from './index';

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

// The token rule (docs/tokens.md) for every theme folder, Classic's shared kit too: no raw colour and no px font
// size in a theme's styles, markup or helpers.
const ids = Object.keys(themes).filter((id) => id !== 'classic');
const scanned = Object.keys(themes);
// Each theme's own exceptions, with their reasons: `<theme>/exempt.ts` (a theme without one fails here).
const exempts: Record<string, TokenExempt[]> = Object.fromEntries(
  await Promise.all(
    scanned.map(async (id) => [id, ((await import(`./${id}/exempt.ts`)) as { exempt: TokenExempt[] }).exempt])
  )
);
// Classic's `:root` and `.dark` blocks in classic.css define the tokens themselves.
const source = (here: string, file: string) => {
  const src = readFileSync(join(here, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return file === 'classic/classic.css' ? src.replace(/^(:root|\.dark) \{[\s\S]*?^\}/gm, '') : src;
};
describe('theme folders use tokens only', () => {
  const here = import.meta.dirname;
  // Palettes, the theme's own definition and its exceptions are where raw colours live; tests may name any.
  const skipped = /(^|\/)(palettes|theme|exempt)\.ts$|\.test\.tsx?$/;
  const files = scanned.flatMap((id) =>
    readdirSync(join(here, id), { recursive: true, encoding: 'utf8' })
      .map((f) => f.replace(/\\/g, '/'))
      .filter((f) => /\.(css|tsx?)$/.test(f) && !skipped.test(f))
      .map((f) => `${id}/${f}`)
  );
  it('gives every exempt value a reason and a file that still holds it', () => {
    for (const [id, list] of Object.entries(exempts))
      for (const e of list) {
        expect(e.reason.trim(), e.value).not.toBe('');
        expect(files, e.value).toContain(`${id}/${e.file}`);
        expect(source(here, `${id}/${e.file}`), `${id}/${e.file}`).toContain(e.value);
      }
  });
  it.each(files)('%s', (file) => {
    let src = source(here, file);
    const [id, ...rest] = file.split('/');
    for (const e of exempts[id!] ?? []) if (e.file === rest.join('/')) src = src.replaceAll(e.value, '');
    expect(src).not.toMatch(/#[0-9a-f]{3,8}\b(?![\w-])/i);
    expect(src).not.toMatch(/\b(rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i);
    expect(src).not.toMatch(/font-size:\s*[\d.]+px/i);
    // Tailwind's raw values: an arbitrary px font size, and a default palette colour (as in sections.test.ts).
    expect(src).not.toMatch(/\btext-\[[\d.]+px\]/);
    expect(src).not.toMatch(
      /\b(?:text|bg|border|fill|stroke|ring|from|via|to|outline|shadow|decoration|divide|caret|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)\b/
    );
  });
});

// Every rule in a theme's own CSS (its entry and its Tier 2 file) is scoped to the theme, so nothing reaches another.
describe('theme CSS is scoped to its theme', () => {
  const here = import.meta.dirname;
  it.each(ids.flatMap((id) => [`${id}/${id}.css`, `${id}/tier2.css`]))('%s', (file) => {
    const id = file.split('/')[0];
    expect(
      file.endsWith('tier2.css') || readFileSync(join(here, file), 'utf8').includes("@import './tier2.css';")
    ).toBe(true);
    const selectors = readFileSync(join(here, file), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/@import[^;]*;/g, '')
      .split('}')
      // A block inside @media has two openings: the media query, then its selector.
      .flatMap((block) =>
        block
          .split('{')
          .slice(0, -1)
          .map((x) => x.trim())
      )
      .filter((x) => x && !x.startsWith('@') && !/^(from|to|\d+%)$/.test(x));
    for (const selector of selectors)
      for (const part of selector.split(/,(?![^(]*\))/))
        expect(part.trim(), selector).toMatch(new RegExp(`^html\\[data-theme='${id}'\\]`));
  });
});

describe('theme.hide', () => {
  const first = (key: string): string | undefined => (STYLE_OPTIONS as Record<string, readonly string[]>)[key]?.[0];
  const choices: Record<string, readonly string[]> = {
    ...STYLE_OPTIONS,
    frame: Decor.shape.frame.shape.variant.options,
    footer: Chrome.shape.footer.options,
    dock: Chrome.shape.dock.options
  };
  for (const theme of Object.values(themes)) {
    it(`${theme.id} hides only real options, never a default`, () => {
      const own: Record<string, unknown> = {
        ...theme.defaults.look.style,
        frame: theme.defaults.decor?.frame?.variant,
        footer: theme.defaults.chrome?.footer,
        dock: theme.defaults.chrome?.dock
      };
      for (const [key, hidden] of Object.entries(theme.hide ?? {})) {
        for (const option of hidden ?? []) {
          expect(choices[key], `${key}: ${option}`).toContain(option);
          expect(option, `${key}: unset means the first option`).not.toBe(first(key));
          expect(option, `${key}: the theme's own default`).not.toBe(own[key]);
        }
      }
    });
  }

  it('offers every option but the hidden ones, and always the one the page has', () => {
    expect(offered(['glass'], STYLE_OPTIONS.card, 'lines')).toEqual(['lines', 'bordered', 'shadow', 'plain']);
    expect(offered(['glass'], STYLE_OPTIONS.card, 'glass')).toEqual([...STYLE_OPTIONS.card]);
    expect(offered(undefined, STYLE_OPTIONS.card, 'lines')).toEqual([...STYLE_OPTIONS.card]);
  });
});
