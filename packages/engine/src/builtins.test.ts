import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BUILTINS } from './builtins';

// Every built-in picture, including a new one: it draws an SVG with its label. Drawings use palette colours
// only; `pixel-` portraits keep fixed skin and hair colours, like a photo.
describe('built-in pictures', () => {
  it.each(Object.keys(BUILTINS))('%s', (id) => {
    const html = renderToStaticMarkup(createElement(BUILTINS[id]!, { label: 'Test label' }));
    expect(html).toMatch(/^<svg[^>]*>/);
    expect(html).toContain('Test label');
    if (!id.startsWith('pixel-')) expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });
});
