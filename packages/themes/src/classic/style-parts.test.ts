import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';

const css = readFileSync(fileURLToPath(new URL('./classic.css', import.meta.url)), 'utf8');
const attr = (part: string) => `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

// The first option is the theme's own look; every other option must have a rule, or picking it does nothing.
describe('Classic draws every look.style option', () => {
  for (const part of STYLE_PARTS) {
    it.each(STYLE_OPTIONS[part].slice(1))(`${part}: %s`, (option) => {
      expect(css).toContain(`[${attr(part)}='${option}']`);
    });
  }
});

// Corners reach everything Tailwind rounds (pictures, inputs, menus), not only buttons and tags.
describe('Classic corners', () => {
  it.each(['sharp', 'round', 'pill'])('%s sets the rounded-md, -lg and -xl sizes', (radius) => {
    const block = css.split(`html[data-radius='${radius}'] [data-classic] {`)[1]?.split('}')[0] ?? '';
    for (const size of ['md', 'lg', 'xl']) expect(block).toContain(`--pf-r-${size}:`);
  });
  it('the Tailwind preset reads them', () => {
    const preset = readFileSync(fileURLToPath(new URL('../../tailwind-preset.cjs', import.meta.url)), 'utf8');
    for (const size of ['md', 'lg', 'xl']) expect(preset).toContain(`var(--pf-r-${size},`);
  });
});
