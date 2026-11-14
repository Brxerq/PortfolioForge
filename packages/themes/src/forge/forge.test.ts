import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseConfig, STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { contrast } from '../contrast';
import { PLATE_GLYPHS } from './name-plate';
import { FORGE_PALETTES } from './palettes';
import { forge } from './theme';

const read = (file: string) =>
  readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const classicCss = read('../classic/classic.css');
// The @import of tier2.css is not a rule; the shared scope test in themes.test.ts reads tier2.css itself.
const css = read('./forge.css').replace(/@import[^;]*;/g, '');
const shell = read('./shell.tsx');
const attr = (part: string) => `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

describe('the forge theme is shown as Midnight', () => {
  it('has the label Midnight and keeps the id forge', () => {
    expect(forge.label).toBe('Midnight');
    expect(forge.id).toBe('forge');
  });
  it('a config with look.theme "forge" still loads', () => {
    const site = JSON.parse(read('../../../../apps/site/portfolio.config.json'));
    const raw = { ...site, look: { ...site.look, theme: 'forge', palette: 'ember', fonts: 'default' } };
    const result = parseConfig(raw);
    expect(result.ok && result.config.look.theme).toBe('forge');
  });
});

// Forge wears the shared section kit: Classic's part rules key on [data-classic], so its page carries it.
describe('Forge draws every look.style option', () => {
  it('its page carries the attribute the part rules key on', () => {
    expect(shell).toMatch(/data-classic\s+data-forge/);
  });
  for (const part of STYLE_PARTS) {
    it.each(STYLE_OPTIONS[part].slice(1))(`${part}: %s`, (option) => {
      expect(classicCss).toContain(`[${attr(part)}='${option}']`);
    });
  }
});

describe('forge.css', () => {
  // Every rule is scoped, so nothing reaches Classic or another theme.
  it('scopes every rule to the theme', () => {
    const selectors = css
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('}')
      // A block inside @media has two openings: the media query, then its selector.
      .flatMap((block) =>
        block
          .split('{')
          .slice(0, -1)
          .map((s) => s.trim())
      )
      .filter((s) => s && !s.startsWith('@') && !/^(from|to|\d+%)$/.test(s));
    for (const selector of selectors)
      // Commas inside :where() are not new selectors.
      for (const part of selector.split(/,(?![^(]*\))/))
        expect(part.trim(), selector).toMatch(/^html\[data-theme='forge'\]/);
  });
  it('plays the sparks only when the visitor allows motion', () => {
    const [before, rest = ''] = css.split('@media (prefers-reduced-motion: no-preference) {');
    const [block = '', after = ''] = rest.split('}\n}');
    expect(block).toContain('animation: forge-sparks');
    expect(before + after).not.toMatch(/animation:/);
  });
  it('uses palette variables only', () => {
    // Shadows and the film frame may use black; text and fills come from the palette.
    const colours = css.replace(/rgb\(0 0 0 \/ [\d.]+\)/g, '').match(/#[0-9a-f]{3,8}\b/gi) ?? [];
    expect(colours).toEqual([]);
  });
});

// The page reads the palette's own values (paletteCss), not only the contract tokens: check those too.
describe('Forge palettes', () => {
  for (const p of FORGE_PALETTES) {
    for (const mode of ['light', 'dark'] as const) {
      const m = p[mode];
      it(`${p.id} ${mode}: text, muted text and links pass AA on every surface`, () => {
        for (const bg of [m.background, m.popover, m.muted])
          for (const fg of [m.foreground, m.mutedForeground, m.link, m.linkHover])
            expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

// The letters of the name plate file (name-plate.ts): a letter of another size would shift the rest.
describe('Forge name plate letters', () => {
  it.each(Object.entries(PLATE_GLYPHS))('%s is 5 wide and 7 high', (_, glyph) => {
    expect(glyph).toMatch(/^[#.]{5}( [#.]{5}){6}$/);
  });

  it('has every capital and digit', () => {
    expect([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].filter((ch) => !(ch in PLATE_GLYPHS))).toEqual([]);
  });
});
