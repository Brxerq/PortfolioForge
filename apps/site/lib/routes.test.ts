import { describe, expect, it } from 'vitest';
import { parseConfig, type PortfolioConfig } from '@portfolioforge/schema';
import raw from '../portfolio.config.json';
import { listMetadata, postMetadata } from './metadata';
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
    // The demo's own blog is swapped for this one, so the posts are known. Projects get their own page.
    ...demo.sections.filter((s) => s.kind !== 'blog').map((s) => (s.id === 'projects' ? { ...s, page: true } : s)),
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
    cover: { path: 'uploads/cover.jpg', width: 1200, height: 400, alt: 'A cover', decorative: false, bytes: 10 }
  },
  translations: [
    { language: 'ar', texts: { 'About ==first==': 'عن ==الأول==' } },
    { language: 'zh-Hant', texts: {} }
  ]
};

describe('the pages of the site', () => {
  it('writes each language page and each post under it, and no draft', () => {
    expect(routes(config)).toEqual(
      [[], ['ar'], ['zh-Hant']].flatMap((home) => [
        home,
        [...home, 'blog'],
        [...home, 'projects'],
        [...home, 'blog', 'first'],
        [...home, 'blog', 'second']
      ])
    );
    expect(routes(demo)).toEqual([[], ['blog'], ['blog', 'before-i-ship'], ['blog', 'small-pages']]);
    // No blog section, no list page.
    expect(routes({ ...demo, sections: demo.sections.filter((s) => s.kind !== 'blog') })).toEqual([[]]);
  });

  it('reads an address back: the language, then the post', () => {
    expect(routeOf(config, undefined)).toEqual({ language: undefined, slug: undefined, list: undefined });
    expect(routeOf(config, ['ar'])).toEqual({ language: 'ar', slug: undefined, list: undefined });
    expect(routeOf(config, ['blog', 'first'])).toEqual({ language: undefined, slug: 'first', list: undefined });
    expect(routeOf(config, ['zh-Hant', 'blog'])).toMatchObject({ language: 'zh-Hant', list: { ids: ['blog'] } });
    expect(routeOf(config, ['projects']).list).toEqual({ path: 'projects/', ids: ['projects'] });
    for (const segments of routes(config)) {
      const { language, slug, list } = routeOf(config, segments);
      const rest = slug ? ['blog', slug] : list ? [list.path.slice(0, -1)] : [];
      expect([...(language ? [language] : []), ...rest]).toEqual(segments);
    }
  });

  it('lists every post of every language in the sitemap', () => {
    const urls = [...sitemap(config).matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1]);
    expect(urls).toEqual(
      ['', 'ar/', 'zh-Hant/'].flatMap((home) =>
        ['', 'blog/', 'projects/', 'blog/first/', 'blog/second/'].map((p) => `https://example.com/repo/${home}${p}`)
      )
    );
  });

  it("gives a post its own title, description, canonical and share tags, in the page's language", () => {
    const m = postMetadata(config, 'en', 'first');
    // Marks are for the page: a title in a tab or a link card is plain.
    expect(m.title).toBe(`About first · ${demo.site.title}`);
    expect(m.description).toBe('The summary of first.');
    expect(m.alternates).toEqual({
      canonical: '/blog/first/',
      languages: {
        en: '/blog/first/',
        ar: '/ar/blog/first/',
        'zh-Hant': '/zh-Hant/blog/first/',
        'x-default': '/blog/first/'
      }
    });
    expect(m.openGraph).toMatchObject({
      type: 'article',
      title: m.title,
      publishedTime: '2026-03-14',
      url: '/blog/first/',
      images: [{ url: '/uploads/cover.jpg', alt: 'A cover' }]
    });
    expect(m.twitter).toMatchObject({ card: 'summary_large_image' });

    const ar = postMetadata(config, 'ar', 'first');
    expect(ar.title).toBe(`عن الأول · ${demo.site.title}`);
    expect(ar.alternates?.canonical).toBe('/ar/blog/first/');
    expect(ar.openGraph).toMatchObject({ url: '/ar/blog/first/' });

    // A month alone is no date for a crawler; no cover and no share image is a small card.
    const second = postMetadata(config, 'en', 'second');
    expect(second.openGraph).not.toHaveProperty('publishedTime');
    expect(second.twitter).toMatchObject({ card: 'summary' });
    // A draft has no page, so no tags.
    expect(postMetadata(config, 'en', 'unfinished')).toEqual({});
    const noUrl = postMetadata({ ...config, site: { ...config.site, url: undefined } }, 'en', 'first');
    expect(noUrl.alternates).toBeUndefined();
    expect(noUrl.openGraph).not.toHaveProperty('url');
    // A cover that is not a PNG or JPEG is no share image: most link cards cannot show WebP or SVG.
    for (const path of ['uploads/cover.webp', 'uploads/cover.svg']) {
      const cover = { ...config.assets.cover!, path };
      const m = postMetadata({ ...config, assets: { ...config.assets, cover } }, 'en', 'first');
      expect(m.openGraph).not.toHaveProperty('images');
      expect(m.twitter).toMatchObject({ card: 'summary' });
      expect(m.twitter).not.toHaveProperty('images');
    }
  });

  it('gives a list page the section name before the site title, and its own canonical', () => {
    const m = listMetadata(config, 'en', { path: 'projects/', ids: ['projects'] });
    const name = config.sections.find((s) => s.id === 'projects')!.title ?? 'Projects';
    expect(m.title).toBe(`${name} · ${demo.site.title}`);
    expect(m.alternates?.canonical).toBe('/projects/');
    expect(m.openGraph).toMatchObject({ url: '/projects/' });
    const ar = listMetadata(config, 'ar', { path: 'blog/', ids: ['blog'] });
    expect(ar.alternates?.canonical).toBe('/ar/blog/');
    expect(ar.openGraph).toMatchObject({ url: '/ar/blog/' });
    const noUrl = listMetadata({ ...config, site: { ...config.site, url: undefined } }, 'en', {
      path: 'blog/',
      ids: ['blog']
    });
    expect(noUrl.openGraph).not.toHaveProperty('url');
  });
});
