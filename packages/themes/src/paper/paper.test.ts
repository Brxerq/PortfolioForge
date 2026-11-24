import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { customClassicPalette } from '../classic/theme';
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
  // A printed sheet: rules in place of boxes, no tone step between sections. 'plain' also drops the hairlines.
  it("'lines' cards are the sheet itself; 'plain' takes the hairlines away", () => {
    expect(css).not.toContain("[data-card='lines']");
    expect(bodyOf("html[data-theme='paper'][data-card='plain'] [data-paper]")).toBe('--pp-hair: transparent;');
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

/** `color-mix(in oklab, fg t, bg)`, as the browser draws `--pp-tone`. */
function oklabMix(fg: string, bg: string, t: number) {
  const lin = (hex: string) =>
    [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
  const lab = (hex: string) => {
    const [r, g, b] = lin(hex) as [number, number, number];
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ];
  };
  const [a, b] = [lab(fg), lab(bg)];
  const [L, A, B] = a.map((x, i) => x * t + b[i]! * (1 - t)) as [number, number, number];
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
  return (
    '#' +
    rgb
      .map((c) => {
        const v = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
        return Math.round(Math.min(1, Math.max(0, v)) * 255)
          .toString(16)
          .padStart(2, '0');
      })
      .join('')
  );
}

// Every second chapter sits on --pp-tone (4% of the ink on the paper): own colours' links must pass there too.
describe('Paper own colours', () => {
  const pairs: [string, string][] = [
    ['#f4f1ea', '#f2e8a0'],
    ['#ffffff', '#ffff00'],
    ['#64748b', '#2e5ce6'],
    ['#000000', '#000080']
  ];
  it.each(pairs)('%s / %s: links and muted text pass AA on the paper and on the tone', (base, accent) => {
    const { css: rules } = paper.customPalette!(base, accent);
    for (const block of rules.split('}').filter((b) => b.includes('--link-color'))) {
      const v = (name: string) => block.match(new RegExp(`--${name}:(#[0-9a-f]{6})`))![1]!;
      const surfaces = [v('background'), oklabMix(v('foreground'), v('background'), 0.04)];
      for (const fg of [v('link-color'), v('link-hover-color'), v('muted-foreground')])
        for (const bg of surfaces) expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('keeps a link that already passes on the tone as Classic makes it', () => {
    const classic = customClassicPalette('#64748b', '#2e5ce6');
    expect(paper.customPalette!('#64748b', '#2e5ce6').css).toContain(`--link-color:${classic.light.link};`);
  });
  it('the surface QA measured: the light link on #f4f4f4', () => {
    const light = paper.customPalette!('#f4f1ea', '#f2e8a0').css.split('}')[0]!;
    expect(contrast(light.match(/--link-color:(#[0-9a-f]{6})/)![1]!, '#f4f4f4')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Paper words', () => {
  it('every language has every key', () => {
    for (const lang of WORD_LANGUAGES)
      expect(Object.keys(words[lang]).sort(), lang).toEqual(Object.keys(words.en).sort());
  });
});
