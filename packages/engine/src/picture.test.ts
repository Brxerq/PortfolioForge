import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BUILTINS } from './builtins';
import { Picture } from './picture';

const scene = (eager?: boolean) =>
  renderToStaticMarkup(
    createElement(Picture, {
      image: { asset: 'builtin:scene-ink-ronin' },
      assets: {},
      basePath: '/portfolio',
      fallbackAlt: 'Ink ronin',
      className: 'size-full',
      eager
    })
  );

describe('built-in scenes on a page', () => {
  // An SVG <image> cannot load lazily, so a scene below the fold is a plain <img> of its file.
  it('outside the hero: a lazy img of the file, cropped like the drawing', () => {
    const html = scene();
    expect(html).not.toContain('<svg');
    expect(html).toMatch(/^<img [^>]*src="\/portfolio\/scenes\/scene-ink-ronin\.webp"/);
    for (const attr of ['loading="lazy"', 'decoding="async"', 'width="1440"', 'height="480"', 'alt="Ink ronin"']) {
      expect(html).toContain(attr);
    }
    expect(html).toContain('object-fit:cover');
    expect(html).toContain('class="size-full"');
    // Theme rules written for photos skip it, so the scene keeps the shape it had as a drawing.
    expect(html).toContain('data-scene=""');
  });

  it('a decorative scene keeps an empty alt', () => {
    const html = renderToStaticMarkup(
      createElement(Picture, {
        image: { asset: 'builtin:scene-ink-ronin' },
        assets: {},
        basePath: '',
        fallbackAlt: ''
      })
    );
    expect(html).toContain('alt=""');
  });

  it('in the hero (eager): still the SVG that links the file', () => {
    const html = scene(true);
    expect(html).toContain('<svg');
    expect(html).toContain('<image href="/portfolio/scenes/scene-ink-ronin.webp"');
    expect(html).not.toContain('loading="lazy"');
  });

  it('without a file (builder, Download SVG, README): the embedded SVG, unchanged', () => {
    const html = renderToStaticMarkup(createElement(BUILTINS['scene-ink-ronin']!, { label: 'Ink ronin' }));
    expect(html).toContain('<svg');
    expect(html).toContain('href="data:image/webp;base64,');
  });
});
