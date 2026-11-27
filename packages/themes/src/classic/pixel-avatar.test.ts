import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PixelAvatar from './pixel-avatar';

describe('PixelAvatar server HTML', () => {
  const html = renderToString(createElement(PixelAvatar, { src: '/uploads/me.webp', alt: 'Hassaan' }));
  const img = html.match(/<img[^>]*>/)?.[0] ?? '';

  it('shows the picture before any script runs (SPD-3)', () => {
    expect(img).toContain('alt="Hassaan"');
    expect(img).not.toMatch(/opacity-0|invisible|(?<![\w-])hidden(?![\w-])|display:\s*none|visibility:\s*hidden/);
  });

  it('marks the picture as the page priority with its size (SPD-8)', () => {
    expect(img).toMatch(/fetchpriority="high"/i); // HTML attribute names ignore case
    expect(img).toMatch(/width="\d+"/);
    expect(img).toMatch(/height="\d+"/);
  });
});
