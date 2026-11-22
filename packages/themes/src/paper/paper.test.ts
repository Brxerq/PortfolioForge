import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { contrast } from '../contrast';
import { WORD_LANGUAGES } from '../theme-words';
import { PAPER_PALETTES } from './palettes';
import { words } from './strings';
import { paper } from './theme';

const read = (file: string) =>
  readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const classicCss = read('../classic/classic.css');
const css = read('./paper.css');
const shell = read('./shell.tsx');
const attr = (part: string) => `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

describe('Paper draws every look.style option', () => {
  it('its page carries the attribute the part rules key on', () => {
    expect(shell).toMatch(/data-classic\s+data-paper/);
  });
  // Paper's own markup has no Classic stripe for the grid squares, and its desk is not Classic's hero light.
  it.each(STYLE_OPTIONS.nodes.slice(1))('nodes: %s marks its lists', (option) => {
    expect(css).toContain(`html[data-theme='paper'][data-nodes='${option}'] [data-paper] .pp-list`);
  });
  it('background: wash lights the desk', () => {
    expect(css).toContain(`html[data-theme='paper'][data-background='wash'] [data-paper]`);
  });
  for (const part of STYLE_PARTS)
    it.each(STYLE_OPTIONS[part].slice(1))(`${part}: %s has a rule`, (option) => {
      expect(classicCss + css).toContain(`[${attr(part)}='${option}']`);
    });
});

// Paper's rules outrank Classic's part rules, so each option Paper restyles must be its own Paper rule.
const rules = css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .split('}')
  .map((chunk) => chunk.split('{'))
  .filter((parts) => parts.length >= 2)
  .map((parts) => ({ selector: parts.at(-2)!.trim(), body: parts.at(-1)!.trim() }));
const bodyOf = (selector: string) => rules.find((r) => r.selector === selector)?.body;

describe('Paper keeps the tag, button and card options apart', () => {
  const tag = (option: string) =>
    `html[data-theme='paper'][data-tag='${option}'] [data-paper] .pp-runin [data-slot='tag']`;
  it('each chip tag option has its own, different rule', () => {
    const bodies = STYLE_OPTIONS.tag.slice(1).map((option) => bodyOf(tag(option)));
    for (const body of bodies) expect(body).toBeTruthy();
    expect(new Set(bodies).size).toBe(bodies.length);
  });
  it('solid tags are paper-coloured text on ink', () => {
    expect(bodyOf(tag('solid'))).toMatch(/(^|; )color: var\(--background\)/);
    expect(bodyOf(tag('solid'))).toContain('background: var(--foreground)');
  });
  it('no rule for every button option sets what the options set', () => {
    for (const { selector, body } of rules.filter(
      (r) => r.selector.replace(/:not\([^)]*\)/g, '').includes('.pf-btn') && !r.selector.includes(':hover')
    ))
      if (!/\[data-button=/.test(selector))
        expect(body, selector).not.toMatch(/(^|; )(color|background|border|border-radius|box-shadow):/);
  });
  it("'lines' cards part the chapters by a tone step, not a rule", () => {
    const body = bodyOf(
      "html[data-theme='paper'][data-card='lines'] [data-paper] .pf-section:nth-child(even of .pf-section:has(> .pp-panel > .pp-head)) > .pp-panel"
    );
    expect(body).toContain('background-color: var(--pp-tone)');
    expect(body).not.toContain('border');
  });
});

describe('paper.css', () => {
  it('sets every own choice', () => {
    for (const rule of [
      "[data-opt-columns='one']",
      "[data-opt-columns='three']",
      "[data-opt-rule='medium']",
      "[data-opt-rule='heavy']",
      "[data-opt-drop-cap='true']"
    ])
      expect(css).toContain(`html[data-theme='paper']${rule}`);
  });
  it('keeps small caps, tracking and drop caps off for Arabic script and Chinese', () => {
    for (const block of css
      .replace(/\s+/g, ' ')
      .replace(/\( /g, '(')
      .replace(/ \)/g, ')')
      .split('}')
      .filter((b) => /font-variant-caps|initial-letter|hyphens/.test(b)))
      expect(block).toContain(
        ":not([lang|='ar'], [lang|='ur'], [lang|='fa'], [lang|='he'], [lang|='zh'], [lang|='ja'], [lang|='ko'])"
      );
  });
  it('uses palette variables only', () => {
    expect(css.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([]);
  });
  it('has a font rule for every font pair but the default', () => {
    for (const f of paper.fonts.slice(1)) expect(css).toContain(`html[data-theme='paper'][data-fonts='${f.id}']`);
  });
});

// The page reads the stock's own values (paletteCss), not only the contract tokens: check those too.
describe('Paper stocks', () => {
  it('are the four of the spec, ivory first', () => {
    expect(PAPER_PALETTES.map((p) => p.id)).toEqual(['ivory', 'newsprint', 'bone', 'kraft']);
  });
  for (const p of PAPER_PALETTES)
    for (const mode of ['light', 'dark'] as const) {
      const m = p[mode];
      it(`${p.id} ${mode}: text, muted text and the spot pass AA on every surface`, () => {
        for (const bg of [m.background, m.popover, m.muted])
          for (const fg of [m.foreground, m.mutedForeground, m.link, m.linkHover])
            expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
    }
});

describe('Paper words', () => {
  it('every language has every key', () => {
    for (const lang of WORD_LANGUAGES)
      expect(Object.keys(words[lang]).sort(), lang).toEqual(Object.keys(words.en).sort());
  });
});
