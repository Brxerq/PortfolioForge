import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { contrast } from '../contrast';
import { TERMINAL_INKS, TERMINAL_PALETTES } from './palettes';

const read = (file: string) =>
  readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const classicCss = read('../classic/classic.css');
// The @import of tier2.css is not a rule; the shared scope test in themes.test.ts reads tier2.css itself.
const css = read('./terminal.css').replace(/@import[^;]*;/g, '');
const shell = read('./shell.tsx');
const attr = (part: string) => `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

// Terminal wears the shared section kit: Classic's part rules key on [data-classic], so its page carries it.
describe('Terminal draws every look.style option', () => {
  it('its page carries the attribute the part rules key on', () => {
    expect(shell).toMatch(/data-classic\s+data-terminal/);
  });
  // A separator's stripe (decor.css .pf-sep) is 200vw wide: without the clip the page scrolls sideways.
  it('its main clips sideways, as Classic does', () => {
    expect(shell).toMatch(/<main [^>]*overflow-x-clip/);
  });
  for (const part of STYLE_PARTS) {
    it.each(STYLE_OPTIONS[part].slice(1))(`${part}: %s`, (option) => {
      expect(classicCss).toContain(`[${attr(part)}='${option}']`);
    });
  }
});

describe('terminal.css', () => {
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
        expect(part.trim(), selector).toMatch(/^html\[data-theme='terminal'\]/);
  });
  it('stops the cursor with reduced motion', () => {
    const block = css.split('@media (prefers-reduced-motion: no-preference) {')[1]?.split('}\n}')[0] ?? '';
    expect(block).toContain('animation: term-blink');
  });
  it('uses palette variables only', () => {
    // Shadows and the tube may use black; text and fills come from the palette.
    const colours = css.replace(/rgb\(0 0 0 \/ [\d.]+\)/g, '').match(/#[0-9a-f]{3,8}\b/gi) ?? [];
    expect(colours).toEqual([]);
  });
});

// The page reads the palette's own values (paletteCss), not only the contract tokens: check those too.
describe('Terminal palettes', () => {
  for (const p of TERMINAL_PALETTES) {
    for (const mode of ['light', 'dark'] as const) {
      const m = p[mode];
      it(`${p.id} ${mode}: text, muted text and links pass AA on every surface`, () => {
        for (const bg of [m.background, m.popover, m.muted])
          for (const fg of [m.foreground, m.mutedForeground, m.link, m.linkHover])
            expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
      it(`${p.id} ${mode}: six tag inks pass AA on every surface`, () => {
        const inks = TERMINAL_INKS[p.id]?.[mode] ?? [];
        expect(inks).toHaveLength(6);
        for (const bg of [m.background, m.popover, m.muted])
          for (const ink of inks) expect(contrast(ink, bg), `${ink} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
