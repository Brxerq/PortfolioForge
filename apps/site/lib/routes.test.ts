import { describe, expect, it } from 'vitest';
import { parseConfig, type PortfolioConfig } from '@portfolioforge/schema';
import raw from '../portfolio.config.json';
import { postMetadata } from './metadata';
import { routeOf, routes } from './routes';
import { sitemap } from './site-files';

const parsed = parseConfig(raw);
if (!parsed.ok) throw new Error('The demo config does not load');
const demo = parsed.config;
const post = (slug: string, more = {}) => ({
  title: `About ==${slug}==`,
  slug,
  date: '2026-03-14',
  summary: `The summary of ${slug}.`,
  tags: [],
  body: ['Text.'],
  ...more
});
const config: PortfolioConfig = {
  ...demo,
  site: { ...demo.site, url: 'https://example.com/repo/' },
  sections: [
    // The demo's own blog is swapped for this one, so the posts are known.
    ...demo.sections.filter((s) => s.kind !== 'blog'),
    {
      id: 'blog',
      kind: 'blog',
      variant: 'classic',
      enabled: true,
      content: {
        items: [
          post('first', { cover: { asset: 'cover' } }),
          post('unfinished', { draft: true }),
          post('second', { date: '2026-02' })
        ]
      }
    }
  ],
  assets: {
    ...demo.assets,
    cover: { path: 'uploads/cover.webp', width: 1200, height: 400, alt: 'A cover', decorative: false, bytes: 10 }
  },
  translations: [{ language: 'ar', texts: { 'About ==first==': 'عن ==الأول==' } }]
};

describe('the pages of the site', () => {
  it('writes each language page and each post under it, and no draft', () => {
    expect(routes(config)).toEqual([
      [],
      ['blog', 'first'],
      ['blog', 'second'],
      ['ar'],
      ['ar', 'blog', 'first'],
      ['ar', 'blog', 'second']
    ]);
    expect(routes(demo)).toEqual([[], ['blog', 'before-i-ship'], ['blog', 'small-pages']]);
  });

  it('reads an address back: the language, then the post', () => {
    expect(routeOf(undefined)).toEqual({ language: undefined, slug: undefined });
    expect(routeOf(['ar'])).toEqual({ language: 'ar', slug: undefined });
    expect(routeOf(['blog', 'first'])).toEqual({ language: undefined, slug: 'first' });
    expect(routeOf(['ar', 'blog', 'first'])).toEqual({ language: 'ar', slug: 'first' });
    for (const segments of routes(config)) {
      const { language, slug } = routeOf(segments);
      expect([...(language ? [language] : []), ...(slug ? ['blog', slug] : [])]).toEqual(segments);
    }
  });

  it('lists every post of every language in the sitemap', () => {
    const urls = [...sitemap(config).matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1]);
    expect(urls).toEqual([
      'https://example.com/repo/',
      'https://example.com/repo/blog/first/',
      'https://example.com/repo/blog/second/',
      'https://example.com/repo/ar/',
      'https://example.com/repo/ar/blog/first/',
      'https://example.com/repo/ar/blog/second/'
    ]);
  });

  it("gives a post its own title, description, canonical and share tags, in the page's language", () => {
    const m = postMetadata(config, 'en', 'first');
    // Marks are for the page: a title in a tab or a link card is plain.
    expect(m.title).toBe(`About first · ${demo.site.title}`);
    expect(m.description).toBe('The summary of first.');
    expect(m.alternates).toEqual({
      canonical: '/blog/first/',
      languages: { en: '/blog/first/', ar: '/ar/blog/first/', 'x-default': '/blog/first/' }
    });
    expect(m.openGraph).toMatchObject({
      type: 'article',
      title: m.title,
      publishedTime: '2026-03-14',
      images: [{ url: '/uploads/cover.webp', alt: 'A cover' }]
    });
    expect(m.twitter).toMatchObject({ card: 'summary_large_image' });

    const ar = postMetadata(config, 'ar', 'first');
    expect(ar.title).toBe(`عن الأول · ${demo.site.title}`);
    expect(ar.alternates?.canonical).toBe('/ar/blog/first/');

    // A month alone is no date for a crawler; no cover and no share image is a small card.
    const second = postMetadata(config, 'en', 'second');
    expect(second.openGraph).not.toHaveProperty('publishedTime');
    expect(second.twitter).toMatchObject({ card: 'summary' });
    // A draft has no page, so no tags.
    expect(postMetadata(config, 'en', 'unfinished')).toEqual({});
    expect(
      postMetadata({ ...config, site: { ...config.site, url: undefined } }, 'en', 'first').alternates
    ).toBeUndefined();
  });
});
