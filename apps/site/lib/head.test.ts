import { describe, expect, it } from 'vitest';
import { parseConfig, type PortfolioConfig } from '@portfolioforge/schema';
import raw from '../portfolio.config.json';
import { metadataFor } from './metadata';
import { sitemap } from './site-files';

const parsed = parseConfig(raw);
if (!parsed.ok) throw new Error('The demo config does not load');
const demo = parsed.config;
const withUrl: PortfolioConfig = {
  ...demo,
  // Without the demo's blog, so the sitemap holds only the language pages.
  sections: demo.sections.filter((s) => s.kind !== 'blog'),
  site: { ...demo.site, url: 'https://example.com/', ogImage: { asset: 'og' } },
  assets: { og: { path: 'uploads/og.png', width: 1200, height: 630, alt: 'Share card', decorative: false, bytes: 10 } },
  translations: [{ language: 'ar', texts: {} }]
};

describe('head tags', () => {
  it('sets canonical, hreflang, base, og:image and a large Twitter card with the site address', () => {
    const m = metadataFor(withUrl);
    expect(String(m.metadataBase)).toBe('https://example.com/');
    expect(m.alternates?.canonical).toBe('/');
    expect(m.alternates?.languages).toEqual({ en: '/', ar: '/ar/', 'x-default': '/' });
    expect(m.openGraph).toMatchObject({ images: [{ url: '/uploads/og.png', width: 1200, height: 630 }] });
    expect(m.twitter).toMatchObject({ card: 'summary_large_image' });
    expect(m.openGraph).toMatchObject({ url: '/' });
    expect(metadataFor(withUrl, 'ar').alternates?.canonical).toBe('/ar/');
    expect(metadataFor(withUrl, 'ar').openGraph).toMatchObject({ url: '/ar/' });
  });

  it('sets no canonical or og:image without the site address', () => {
    const m = metadataFor({ ...withUrl, site: { ...withUrl.site, url: undefined } });
    expect(m.alternates).toBeUndefined();
    expect(m.openGraph).not.toHaveProperty('images');
    expect(m.openGraph).not.toHaveProperty('url');
    expect(m.twitter).toMatchObject({ card: 'summary' });
  });

  it('shares only a PNG or JPEG file as the share image', () => {
    const withPath = (path: string) => metadataFor({ ...withUrl, assets: { og: { ...withUrl.assets.og!, path } } });
    expect(withPath('uploads/og.jpg').openGraph).toMatchObject({ images: [{ url: '/uploads/og.jpg' }] });
    for (const path of ['uploads/og.webp', 'uploads/og.svg', 'uploads/og.mp4']) {
      const m = withPath(path);
      expect(m.openGraph).not.toHaveProperty('images');
      expect(m.twitter).toMatchObject({ card: 'summary' });
      expect(m.twitter).not.toHaveProperty('images');
    }
  });

  it('lists every language page once in the sitemap', () => {
    const urls = [...sitemap(withUrl).matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1]);
    expect(urls).toEqual(['https://example.com/', 'https://example.com/ar/']);
  });
});
