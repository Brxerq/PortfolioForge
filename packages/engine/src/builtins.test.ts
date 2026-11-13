import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BUILTIN_GROUPS, BUILTINS, PIXEL_FILL } from './builtins';
import { PIXEL_BACKGROUNDS, PIXEL_COVERS, PIXEL_ICONS, PIXEL_PORTRAITS } from './pixel-pack';

const portraits = new Set(BUILTIN_GROUPS.find((g) => g.label === 'Portraits')!.ids);
// Letters any picture may use: palette colours. The rest (hair, skin, eyes, mouth) are for portraits only.
const TOKEN_LETTERS = Object.keys(PIXEL_FILL).filter((k) => PIXEL_FILL[k]!.startsWith('var('));

// Every built-in picture, including a new one: it draws an SVG with its label. Drawings use palette colours
// only; portraits keep fixed skin and hair colours, like a photo.
describe('built-in pictures', () => {
  it.each(Object.keys(BUILTINS))('%s', (id) => {
    const html = renderToStaticMarkup(createElement(BUILTINS[id]!, { label: 'Test label' }));
    expect(html).toMatch(/^<svg[^>]*>/);
    expect(html).toContain('Test label');
    if (!portraits.has(id)) expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });

  it('keeps pixel-dev first: a new picture field starts with it', () => {
    expect(Object.keys(BUILTINS)[0]).toBe('pixel-dev');
  });

  it('lists every built-in in exactly one picker group', () => {
    expect(BUILTIN_GROUPS.flatMap((g) => g.ids).sort()).toEqual(Object.keys(BUILTINS).sort());
  });
});

describe('pixel pack', () => {
  const sets = { PIXEL_PORTRAITS, PIXEL_COVERS, PIXEL_ICONS, PIXEL_BACKGROUNDS };
  const all = Object.values(sets).flatMap((set) => Object.entries(set));

  it('has at least 12 portraits, 8 covers, 8 icons and 4 backgrounds', () => {
    // pixel-dev is a portrait too.
    expect(Object.keys(PIXEL_PORTRAITS).length + 1).toBeGreaterThanOrEqual(12);
    expect(Object.keys(PIXEL_COVERS).length).toBeGreaterThanOrEqual(8);
    expect(Object.keys(PIXEL_ICONS).length).toBeGreaterThanOrEqual(8);
    expect(Object.keys(PIXEL_BACKGROUNDS).length).toBeGreaterThanOrEqual(4);
  });

  it.each(all)('%s: rows of one length, every letter has a fill', (id, rows) => {
    expect(rows.every((r) => r.length === rows[0]!.length)).toBe(true);
    const letters = new Set(rows.join('').replaceAll('.', ''));
    const allowed = id in PIXEL_PORTRAITS ? Object.keys(PIXEL_FILL) : TOKEN_LETTERS;
    expect([...letters].filter((l) => !allowed.includes(l))).toEqual([]);
  });

  it.each(all.map(([id]) => id))('%s: draws sharp and is listed with its licence in docs/assets.md', (id) => {
    expect(renderToStaticMarkup(createElement(BUILTINS[id]!, { label: 'x' }))).toContain(
      'shape-rendering="crispEdges"'
    );
    expect(readFileSync(new URL('../../../docs/assets.md', import.meta.url), 'utf8')).toContain(`\`${id}\``);
  });
});
