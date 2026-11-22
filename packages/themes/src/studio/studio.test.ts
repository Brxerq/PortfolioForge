import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { contrast } from '../contrast';
import { customClassicPalette, readable } from '../classic/theme';
import { customTiles, STUDIO_PALETTES, STUDIO_TILES, tileChip, tiles } from './palettes';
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
  // These mean something else on a field, so Studio has its own rule for each.
  it.each([
    ['card', ['glass', 'bordered', 'lines', 'plain']],
    ['title', ['plain', 'underline', 'bar', 'highlight']],
    ['tag', ['solid', 'outline', 'mono', 'plain']],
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

  it('draws each avatarRing option on .pf-avatar, in the field letters, over Classic’s ring', () => {
    const base = rule(`html[data-theme='studio'] ${avatar}`);
    for (const d of ['box-shadow: none', 'filter: none']) expect(base).toContain(d);
    expect(rule(`html[data-theme='studio'] ${avatar}::after`)).toContain('content: none');
    for (const o of STYLE_OPTIONS.avatarRing)
      expect(rule(`html[data-theme='studio'][data-avatar-ring='${o}'] ${avatar}`), o).not.toBe('');
    // Never the accent: the ring is the field's own letters, readable on every field.
    expect(css.match(/data-avatar-ring[^{]*\{[^}]*\}/g)!.join('')).not.toContain('accent');
  });
});

describe('studio.css motion', () => {
  it('moves the marquee and the ring only when motion is allowed', () => {
    for (const name of ['st-marquee ', 'st-spin ']) {
      expect(motionBlocks, name).toContain(name);
      expect(css.split('@media')[0], name).not.toContain(name);
    }
  });
  it('stops the marquee by its button or a pointer on its words, never on focus', () => {
    expect(css).toContain('.st-marquee[data-paused] .st-marquee-row');
    expect(css).toContain('.st-marquee-row:hover');
    // A pointer on the Play button must not hold the strip, or Play would never play.
    expect(css).not.toMatch(/\.st-marquee(?!-row)[^{,]*:hover|st-marquee[^{]*:focus/);
  });
  it('mirrors the marquee and the brutal shadow for right-to-left pages', () => {
    expect(css).toContain('translateX(calc(-50% * var(--pf-x, 1)))');
    expect(css).toContain('calc(0.25rem * var(--pf-x, 1)) 0.25rem 0');
  });
  it('keeps the display face first for right-to-left and Chinese pages', () => {
    expect(css).not.toMatch(/:lang\(ar\)[^{]*\{[^}]*--st-display/);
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
      it(`${p.id} ${mode}: a tag chip on every field keeps its text AA and shows against the field`, () => {
        for (const [bg, fg, off] of STUDIO_TILES[p.id]![mode]) {
          const chip = tileChip(bg, fg, off);
          expect(contrast(fg, chip), `${fg} on ${chip} (field ${bg})`).toBeGreaterThanOrEqual(4.5);
          expect(chip).not.toBe(bg);
        }
      });
      it(`${p.id} ${mode}: six fields, each text AA on its fill, and a button of the text on the other page colour`, () => {
        const list = STUDIO_TILES[p.id]![mode];
        expect(list).toHaveLength(6);
        for (const [bg, fg, off] of list) {
          expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
          expect(contrast(off, fg), `${off} on ${fg}`).toBeGreaterThanOrEqual(4.5);
        }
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
    for (const [bg, fg, off] of [...t.light, ...t.dark]) {
      expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(off, fg), `${off} on ${fg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it.each(inputs)('%s / %s: a tag chip on every tile keeps its text AA', (base, accent) => {
    const t = customTiles(customClassicPalette(base, accent), base, accent);
    for (const [bg, fg, off] of [...t.light, ...t.dark]) {
      const chip = tileChip(bg, fg, off);
      expect(contrast(fg, chip), `${fg} on ${chip} (tile ${bg})`).toBeGreaterThanOrEqual(4.5);
      expect(chip).not.toBe(bg);
    }
  });
  it('fills a tag on a tile with its chip, and a tag on the paper or the ink tile with muted', () => {
    expect(css).toMatch(/\[data-slot='tag'\] \{[^}]*background: var\(--st-chip, var\(--muted\)\);/);
    for (let n = 1; n <= 6; n++) expect(css).toContain(`--st-chip: var(--studio-tile-${n}-chip);`);
    // A section's own accent fills the section: its tags take the chip made for that fill (part-colors.ts).
    expect(css).toContain('--st-chip: var(--section-fill-chip);');
    expect(studio.css).toContain('--studio-tile-1-chip:');
    // The paper, the ink tile, a plain card and the project dialog.
    expect(css.match(/--st-chip: initial;/g)).toHaveLength(4);
  });
  it('writes the tiles for data-palette="custom"', () => {
    const { css: rules } = studio.customPalette!('#abc', '#f0f');
    expect(rules).toContain("html[data-palette='custom']{--colors-accent");
    expect(rules).toMatch(/html\[data-palette='custom'\]\.dark\{--studio-tile-1:/);
  });
});

describe('the wall of tiles', () => {
  it('paints no section a field of its own: the tiles carry the inks', () => {
    expect(studio.css).not.toMatch(/\.pf-section:nth-of-type/);
    for (let n = 1; n <= 6; n++) expect(css).toContain(`[data-tile='${n}']`);
  });
});

describe('readable steps', () => {
  // #757575 passes AA only on pure black or white: the steps must reach t = 1 exactly.
  it('tries full black or white as the last step', () => {
    expect(readable('#757575', '#000000', 4.5, '#757575')).toBe('#000000');
    const [[bg, fg]] = tiles(['#757575'], { foreground: '#757575', background: '#757575' } as never) as [
      [string, string, string]
    ];
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
