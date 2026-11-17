import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { themes } from '../index';

// A Windows checkout may have CRLF line ends.
const css = readFileSync(fileURLToPath(new URL('./classic.css', import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const attr = (part: string) => `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

// The first option is the theme's own look; every other option must have a rule, or picking it does nothing.
// Each theme draws the parts it lists (Theme.parts, all when left out) with Classic's shared rules, which key on
// [data-classic] and so reach every theme's page (packages/sections/src/themed/themed.test.ts checks the root), or
// with its own rules in <id>/<id>.css and <id>/tier2.css.
for (const theme of Object.values(themes)) {
  const own = new URL(`../${theme!.id}/${theme!.id}.css`, import.meta.url);
  const tier2 = new URL(`../${theme!.id}/tier2.css`, import.meta.url);
  const rules =
    css +
    (theme!.id !== 'classic' ? [own, tier2].map((f) => (existsSync(f) ? readFileSync(f, 'utf8') : '')).join('\n') : '');
  describe(`${theme!.label} draws every look.style option it lists`, () => {
    for (const part of theme!.parts ?? STYLE_PARTS) {
      it.each(STYLE_OPTIONS[part].slice(1))(`${part}: %s`, (option) => {
        expect(rules).toContain(`[${attr(part)}='${option}']`);
      });
    }
  });
}

// Corners reach everything Tailwind rounds (pictures, inputs, menus), not only buttons and tags.
describe('Classic corners', () => {
  it.each(['sharp', 'round', 'pill'])('%s sets the rounded-md, -lg and -xl sizes', (radius) => {
    const block = css.split(`html[data-radius='${radius}'] [data-classic] {`)[1]?.split('}')[0] ?? '';
    for (const size of ['md', 'lg', 'xl']) expect(block).toContain(`--pf-r-${size}:`);
    // Text boxes and pictures use these too: a huge radius turns them into ovals. Pill buttons and tags have
    // their own rule.
    for (const [, value] of block.matchAll(/--pf-r-\w+:\s*([\d.]+)rem/g))
      expect(Number(value)).toBeLessThanOrEqual(1.5);
    expect(block).not.toMatch(/--pf-r-\w+:\s*\d+px/);
  });
  it('the Tailwind preset reads them', () => {
    const preset = readFileSync(fileURLToPath(new URL('../../tailwind-preset.cjs', import.meta.url)), 'utf8');
    for (const size of ['md', 'lg', 'xl']) expect(preset).toContain(`var(--pf-r-${size},`);
  });
  it.each(['compact', 'airy'])('spacing %s moves cards, separators, form fields and the dock', (density) => {
    for (const target of ['.site-frame {', "[data-slot='panel-body'] {", "[data-slot='field'] {", '{\n  --pf-dock-pad'])
      expect(css).toContain(`html[data-density='${density}'] [data-classic] ${target}`);
    const dock = readFileSync(fileURLToPath(new URL('./scoreboard-dock.module.css', import.meta.url)), 'utf8');
    expect(dock).toContain('var(--pf-dock-pad,');
  });
  // The column follows look.width. The top bar, footer and rails follow it too, but never go under 48rem: the
  // bar's links wrap in less.
  it.each([
    ['shell.tsx', 'md:max-w-[var(--content-width,48rem)]'],
    ['top-nav.tsx', 'md:max-w-[max(var(--content-width,48rem),48rem)]'],
    ['footer.tsx', 'md:max-w-[max(var(--content-width,48rem),48rem)]']
  ])('page width (look.width) reaches %s', (file, width) => {
    const src = readFileSync(fileURLToPath(new URL(`./${file}`, import.meta.url)), 'utf8');
    expect(src).toContain(width);
    expect(src).not.toMatch(/md:max-w-(3xl|6xl)/);
  });
  it('page width (look.width) reaches the guide rails', () => {
    const rails = css.split('.guide-rails {')[1]?.split('}')[0] ?? '';
    expect(rails).toContain('max(var(--content-width, 48rem), 48rem)');
  });
  // With narrow the rails stay at 48rem, so the nodes on their outer lines move out with them, not into the top bar.
  it('the rail nodes follow the rails', () => {
    const nodes = css.split('@media (min-width: 48rem) {\n  [data-classic] .rail-nodes {')[1]?.split('}')[0] ?? '';
    expect(nodes).toContain('max(var(--content-width, 48rem), 48rem)');
  });
  it('the dock and its colour tiles follow them', () => {
    const dock = readFileSync(fileURLToPath(new URL('./scoreboard-dock.module.css', import.meta.url)), 'utf8');
    expect(dock).toContain('var(--pf-r-xl,');
    expect(dock).toContain('var(--pf-r-md,');
  });
});

// chrome.nav rail and floating hide the top bar's section links; the language menu is a <nav> in that bar too.
it('the rail and the floating nav keep the language menu in the top bar', () => {
  expect(css).toContain('> header nav:not([data-pf-languages]),');
  expect(css).not.toMatch(/> header nav,/);
});
