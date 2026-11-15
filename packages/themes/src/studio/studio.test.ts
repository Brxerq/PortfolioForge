import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { contrast } from '../contrast';
import { customClassicPalette } from '../classic/theme';
import { customTiles, STUDIO_PALETTES, STUDIO_TILES } from './palettes';
import { studio } from './theme';

const read = (file: string) =>
  readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const classicCss = read('../classic/classic.css');
const css = read('./studio.css').replace(/\/\*[\s\S]*?\*\//g, '');
const shell = read('./shell.tsx');
const attr = (part: string) => `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
/** The blocks inside `@media (prefers-reduced-motion: no-preference) { ... }`. */
const motionBlocks = css.split('prefers-reduced-motion: no-preference) {').slice(1).join('');

describe('Studio draws every look.style option', () => {
  it('its page carries the attribute the part rules key on', () => {
    expect(shell).toMatch(/data-classic\s+data-studio/);
  });
  // Studio's own rule, or Classic's (which reaches the page through data-classic).
  for (const part of STYLE_PARTS) {
    it.each(STYLE_OPTIONS[part].slice(1))(`${part}: %s`, (option) => {
      const rule = `[${attr(part)}='${option}']`;
      expect(css.includes(rule) || classicCss.includes(rule)).toBe(true);
    });
  }
  // These mean something else on the board, so Studio has its own rule for each.
  it.each([
    ['card', ['glass', 'bordered', 'lines', 'plain']],
    ['title', ['plain', 'underline', 'bar', 'highlight']],
    ['tag', ['solid', 'outline', 'mono', 'plain']],
    ['nodes', ['dot', 'ring', 'plus', 'none']],
    ['avatarRing', ['solid', 'dashed', 'glow', 'none', 'spin']]
  ] as const)('%s has Studio rules', (part, options) => {
    for (const o of options) expect(css).toContain(`[${attr(part)}='${o}']`);
  });

  /** The declarations of the rule with exactly this selector, or '' when there is none. */
  const rule = (selector: string) => {
    const at = css.indexOf(`${selector} {`);
    return at < 0 ? '' : css.slice(at, css.indexOf('}', at));
  };

  // The crop and the ring sit on .pf-avatar itself, the element the builder outlines and the e2e style-parts spec reads.
  const avatar = '[data-studio] .st-avatar.pf-avatar';
  it('crops the picture on .pf-avatar for every look.style.avatar option', () => {
    expect(rule(`html[data-theme='studio'] ${avatar}`)).toContain('border-radius: 50%');
    for (const o of STYLE_OPTIONS.avatar.slice(1))
      expect(rule(`html[data-theme='studio'][data-avatar='${o}'] ${avatar}`), o).toContain('border-radius:');
  });

  it('draws each avatarRing option on .pf-avatar, over Classic’s ring', () => {
    // [data-studio] .st-avatar.pf-avatar outranks Classic's html:not([..])[..] :is(.pf-avatar, ..).
    const base = rule(`html[data-theme='studio'] ${avatar}`);
    for (const d of ['border: var(--st-line) solid', 'box-shadow: none', 'filter: none']) expect(base).toContain(d);
    expect(rule(`html[data-theme='studio'] ${avatar}::after`)).toContain('content: none');
    for (const o of STYLE_OPTIONS.avatarRing)
      expect(rule(`html[data-theme='studio'][data-avatar-ring='${o}'] ${avatar}`), o).not.toBe('');
  });
});

describe('studio.css motion', () => {
  it('moves the marquee, the deck and the spin ring only when motion is allowed', () => {
    for (const name of ['st-marquee ', 'st-spin ', 'st-wobble ', 'rotate(calc(var(--st-tilt']) {
      expect(motionBlocks, name).toContain(name);
      expect(css.split('@media')[0], name).not.toContain(name);
    }
  });
  it('mirrors the hard shadow for right-to-left pages', () => {
    expect(css).toMatch(/html\[data-theme='studio'\]\[dir='rtl'\] \{\s*--st-dx: -/);
    // Slants (deck cards, stickers, the status pill) flip with page.css's --pf-x.
    for (const slant of ['var(--st-tilt, 0deg) * var(--pf-x', 'var(--st-rot, 0deg) * var(--pf-x', '-6deg * var(--pf-x'])
      expect(css, slant).toContain(slant);
  });
  it('uses palette variables only', () => {
    expect(css.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([]);
  });
});

const surfaces = (m: (typeof STUDIO_PALETTES)[number]['light']) => [m.background, m.popover, m.muted];

describe('Studio palettes', () => {
  it('has the four sets of the spec, with Poster first', () => {
    expect(studio.palettes.map((p) => p.id)).toEqual(['poster', 'riso', 'candy', 'ink']);
  });
  for (const p of STUDIO_PALETTES) {
    for (const mode of ['light', 'dark'] as const) {
      const m = p[mode];
      it(`${p.id} ${mode}: text, muted text and links pass AA on every surface`, () => {
        for (const bg of surfaces(m))
          for (const fg of [m.foreground, m.mutedForeground, m.link, m.linkHover])
            expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
      it(`${p.id} ${mode}: six tiles, each text AA on its fill`, () => {
        const list = STUDIO_TILES[p.id]![mode];
        expect(list).toHaveLength(6);
        for (const [bg, fg] of list) expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe('Studio own colours', () => {
  const inputs: [string, string][] = [
    ['#ffffff', '#ffff00'],
    ['#000000', '#000080'],
    ['#ff0000', '#00ff00'],
    ['#64748b', '#2e5ce6'],
    ['#808080', '#7f7f7f']
  ];
  it.each(inputs)('%s / %s: every tile is readable in light and dark', (base, accent) => {
    const t = customTiles(customClassicPalette(base, accent), base, accent);
    for (const [bg, fg] of [...t.light, ...t.dark])
      expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('writes the tiles for data-palette="custom"', () => {
    const { css: rules } = studio.customPalette!('#abc', '#f0f');
    expect(rules).toContain("html[data-palette='custom']{--colors-accent");
    expect(rules).toMatch(/html\[data-palette='custom'\]\.dark\{--studio-tile-1:/);
  });
});
