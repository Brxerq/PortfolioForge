import type { Metadata } from 'next';
import { stringsFor, translateConfig } from '@portfolioforge/engine';
import { siteAddress, type PortfolioConfig } from '@portfolioforge/schema';
import { plain } from '@portfolioforge/schema/marks';
import { postPath, posts, registry, type ListPage } from '@portfolioforge/sections';
import { basePath } from './base-path';
import { defaultFavicon, files } from './site-files';

// Uploads are files in /uploads. An icon or share image that is a built-in picture has no file, so it is skipped.
const file = (config: PortfolioConfig, image: PortfolioConfig['site']['favicon']) => {
  const meta = image && config.assets[image.asset];
  return meta
    ? { url: `/${meta.path}`, width: meta.width, height: meta.height, alt: meta.decorative ? '' : meta.alt }
    : null;
};
// Every link card takes a PNG or JPEG. SVG, GIF and video are never a share image. A post cover may also be WebP:
// the builder saves covers as WebP, and most cards show it.
const shareFile = (config: PortfolioConfig, image: PortfolioConfig['site']['ogImage'], types = /\.(png|jpg)$/) => {
  const f = file(config, image);
  return f && types.test(f.url) ? f : null;
};
/** The address of a language's page under the site: '/' for the main language, '/<tag>/' for the others. */
const pathOf = (main: PortfolioConfig, tag: string) => (tag === main.site.language ? '/' : `/${tag}/`);

/** The metadata of the page in `language` (the main one when left out). */
export function metadataFor(main: PortfolioConfig, language = main.site.language): Metadata {
  const config = translateConfig(main, language, registry);
  const { site } = config;
  const tags = (main.translations ?? []).map((t) => t.language);
  // Each page names every language's page, itself included, and the main one as the default (hreflang).
  const languages = tags.length
    ? Object.fromEntries(
        [main.site.language, ...tags].map((tag) => [tag, pathOf(main, tag)]).concat([['x-default', '/']])
      )
    : undefined;
  const icon = file(config, site.favicon);
  // The home-screen icon is the favicon PNG copied at build time; without that copy there is no apple icon link.
  const apple = files(config).includes('apple-touch-icon.png');
  // Crawlers need a full address for the share image, so it needs the site address.
  const share = site.url ? shareFile(config, site.ogImage) : null;

  return {
    title: site.title,
    description: site.description,
    ...(site.url && {
      metadataBase: new URL(siteAddress(site.url)),
      alternates: { canonical: pathOf(main, site.language), ...(languages && { languages }) }
    }),
    // Next adds the base path to its own files only. The share image gets it from the site address instead.
    icons: icon
      ? { icon: `${basePath}${icon.url}`, ...(apple && { apple: `${basePath}/apple-touch-icon.png` }) }
      : site.favicon
        ? undefined
        : { icon: { url: defaultFavicon(config), type: 'image/svg+xml' } },
    manifest: `${basePath}/site.webmanifest`,
    openGraph: {
      type: 'website',
      ...(site.url && { url: pathOf(main, site.language) }),
      title: site.title,
      description: site.description,
      ...(share && { images: [share] })
    },
    twitter: {
      card: share ? 'summary_large_image' : 'summary',
      title: site.title,
      description: site.description,
      ...(share && { images: [share.url] })
    }
  };
}

/**
 * The metadata of one blog post's page in `language`, over the layout's (`metadataFor`): the post's own title,
 * description (its summary), canonical address, the same post in each language, and share tags with its cover when
 * that is a PNG, JPEG or WebP upload (else the site's share image). Next replaces `alternates`, `openGraph` and
 * `twitter` whole, so each is complete here.
 */
export function postMetadata(main: PortfolioConfig, language: string, slug: string): Metadata {
  const config = translateConfig(main, language, registry);
  const post = posts(config).find((p) => p.post.slug === slug)?.post;
  if (!post) return {};
  const { site } = config;
  const title = `${plain(post.title)} · ${site.title}`;
  const description = post.summary ? plain(post.summary) : site.description;
  const share = site.url
    ? (shareFile(config, post.cover, /\.(png|jpg|webp)$/) ?? shareFile(config, site.ogImage))
    : null;
  const alternates = site.url ? alternatesOf(main, language, postPath(slug)) : null;
  return {
    title,
    description,
    ...(alternates && { alternates }),
    openGraph: {
      type: 'article',
      ...(alternates && { url: alternates.canonical }),
      title,
      description,
      // A month alone is no date for a crawler.
      ...(post.date.length > 7 && { publishedTime: post.date }),
      ...(share && { images: [share] })
    },
    twitter: {
      card: share ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(share && { images: [share.url] })
    }
  };
}

/** The canonical address of a page under each language's page (`path`), and the same page in each language. */
function alternatesOf(main: PortfolioConfig, language: string, path: string) {
  const tags = (main.translations ?? []).map((t) => t.language);
  return {
    canonical: `${pathOf(main, language)}${path}`,
    ...(tags.length && {
      languages: Object.fromEntries(
        [main.site.language, ...tags]
          .map((tag) => [tag, `${pathOf(main, tag)}${path}`])
          .concat([['x-default', `/${path}`]])
      )
    })
  };
}

/**
 * The metadata of a list page in `language` (the blog's list or a section's own page): the section's name before the
 * site's title, its own canonical address and the same page in each language.
 */
export function listMetadata(main: PortfolioConfig, language: string, list: ListPage): Metadata {
  const config = translateConfig(main, language, registry);
  const { site } = config;
  const section = config.sections.find((s) => s.id === list.ids[0]);
  if (!section) return {};
  const name = section.title ?? stringsFor(site.language).sections[section.kind] ?? section.kind;
  const title = `${plain(name)} · ${site.title}`;
  const share = site.url ? shareFile(config, site.ogImage) : null;
  const alternates = site.url ? alternatesOf(main, language, list.path) : null;
  return {
    title,
    description: site.description,
    ...(alternates && { alternates }),
    openGraph: {
      type: 'website',
      ...(alternates && { url: alternates.canonical }),
      title,
      description: site.description,
      ...(share && { images: [share] })
    },
    twitter: {
      card: share ? 'summary_large_image' : 'summary',
      title,
      description: site.description,
      ...(share && { images: [share.url] })
    }
  };
}
