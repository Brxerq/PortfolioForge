import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BUILTIN_GROUPS, BUILTIN_LABELS, BUILTINS, PIXEL_FILL } from './builtins';
import { SCENE_WEATHER } from './scene-weather';
import { PIXEL_BACKGROUNDS, PIXEL_COVERS, PIXEL_ICONS, PIXEL_PORTRAITS } from './pixel-pack';

const portraits = new Set(['pixel-dev', ...Object.keys(PIXEL_PORTRAITS)]);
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

  it('starts new picture fields with a scenic landscape', () => {
    expect(Object.keys(BUILTINS)[0]).toBe('pixel-scene-alpine-lake');
  });

  it('offers only named panoramic scenes, once each; older pictures still render', () => {
    const ids = BUILTIN_GROUPS.flatMap((g) => g.ids);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(Object.keys(BUILTIN_LABELS).sort());
    expect(ids.sort()).toEqual(Object.keys(SCENE_WEATHER).sort());
    for (const id of ids) {
      const html = renderToStaticMarkup(createElement(BUILTINS[id]!, { label: 'Landscape' }));
      expect(html).toContain('viewBox="0 0 1440 480"');
      expect(html).toContain('data:image/webp;base64,');
    }
    expect(ids).not.toContain('pixel-dev');
    expect(ids).not.toContain('mark-rings');
    expect(BUILTINS['pixel-dev']).toBeDefined();
    expect(BUILTINS['mark-rings']).toBeDefined();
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
