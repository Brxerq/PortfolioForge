import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseConfig } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { contrast } from '../contrast';
import { PLATE_GLYPHS } from './name-plate';
import { FORGE_PALETTES } from './palettes';
import { forge } from './theme';

const read = (file: string) =>
  readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
// The @import of tier2.css is not a rule; the shared scope test in themes.test.ts reads tier2.css itself.
const css = read('./forge.css').replace(/@import[^;]*;/g, '');
const shell = read('./shell.tsx');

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

// The shared part rules key on [data-classic], so the page carries it (style-parts.test.ts checks every option).
describe('the Midnight shell', () => {
  it('its root carries the attribute the part rules key on', () => {
    expect(shell).toMatch(/data-classic\s+data-forge/);
  });
  it('has no top bar: the sections are in the floating dock', () => {
    expect(shell).not.toContain('<header');
    expect(shell).toContain('className="forge-nav"');
  });
});

describe('forge.css', () => {
  it('keeps the Tier 2 file', () => {
    expect(read('./forge.css')).toContain("@import './tier2.css';");
  });
  // Every animation and transition needs both leaves: the system setting and look.motion.
  it('plays motion only when the visitor and look.motion allow it', () => {
    const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
    let media = '';
    const moving: { media: string; selector: string }[] = [];
    for (const m of src.matchAll(/(@media[^{]*)\{|([^{}]+)\{([^{}]*)\}|\}/g)) {
      if (m[1]) media = m[1];
      else if (m[2] === undefined) media = '';
      else if (/\b(animation|transition):(?!\s*none\s*;)/.test(m[3]!)) moving.push({ media, selector: m[2].trim() });
    }
    expect(moving.length).toBeGreaterThan(0);
    for (const { media, selector } of moving) {
      expect(media, selector).toContain('prefers-reduced-motion: no-preference');
      expect(selector).toMatch(/data-motion='(lively|subtle)'|:not\(\[data-motion='none'\]\)/);
    }
  });
  // The shared scroll reveal hides what waits below the fold until it scrolls in; with motion none it must not.
  it('shows every item at once with look.motion none', () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, body]) => [s!.trim(), body!] as const);
    const rule = (part: string, decl: RegExp) =>
      rules.some(([s, body]) => s.includes("[data-motion='none']") && s.includes(part) && decl.test(body));
    expect(rule('[data-wait]', /opacity:\s*1/)).toBe(true);
    expect(rule('[data-seen]', /animation:\s*none/)).toBe(true);
  });
  it('uses palette variables only', () => {
    // Shadows and the stage's edges may use black; text and fills come from the palette.
    const src = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/rgb\(0 0 0 \/ [\d.]+\)/g, '');
    const colours =
      src.match(
        /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(|:[^;{}]*\b(white|black|red|green|blue|gray|grey|orange|yellow|purple|pink|silver|gold)\b/gi
      ) ?? [];
    expect(colours).toEqual([]);
  });
  // A grid child with no area lands in column 1, the picture's auto column, and widens it to its own width.
  it('lays the CV button across the hero, not in the picture column', () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, body]) => [s!.trim(), body!] as const);
    expect(
      rules.some(([s, body]) => s.endsWith('.forge-room > .pf-cv') && /grid-column:\s*1\s*\/\s*-1/.test(body))
    ).toBe(true);
  });
  // One value of each is the base look with no rule of its own (soft, many, pixel); every other value has a rule.
  it.each([
    ['spotlight', ['strong', 'off']],
    ['sparks', ['some', 'none']],
    ['nameplate', ['outline', 'embossed', 'plain']]
  ])('acts on every value of look.themeOptions.forge.%s', (key, values) => {
    for (const value of values) expect(css).toContain(`[data-opt-${key}='${value}']`);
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
