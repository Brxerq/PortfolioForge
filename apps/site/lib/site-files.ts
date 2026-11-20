import { existsSync } from 'node:fs';
import path from 'node:path';
import { faviconSvg, resolvePalette } from '@portfolioforge/engine';
import { siteAddress, type PortfolioConfig } from '@portfolioforge/schema';
import { listPages, postPath, posts } from '@portfolioforge/sections';
import { dotPng, icoFromPng } from './ico';

/** The site address with no slash at the end, or '' without one. */
export const siteUrl = (config: PortfolioConfig) => siteAddress(config.site.url);

/** The favicon upload, when it is a file (a built-in picture has none). */
export const faviconFile = (config: PortfolioConfig) => {
  const id = config.site.favicon?.asset;
  return (id && config.assets[id]) || null;
};

/** The palette's colours in the mode the manifest uses: light unless the look is dark. */
const faviconTokens = (config: PortfolioConfig) =>
  resolvePalette(config)[config.look.mode === 'dark' ? 'dark' : 'light'];

/**
 * The favicon without site.favicon: the builder's first favicon design (the initials on a circle) in the accent of
 * the palette. Inline, so it needs no file. /favicon.ico (`faviconIco`) is a plain accent dot: an ICO holds no SVG.
 */
export const defaultFavicon = (config: PortfolioConfig) => {
  const t = faviconTokens(config);
  const svg = faviconSvg('circle', config.profile.name, { accent: t.accent, accentFg: t['accent-fg'] });
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

/** Whether an upload's file is in public/ (the build runs in apps/site). */
const inPublic = (file: string) => existsSync(path.join(process.cwd(), 'public', file));

/** The favicon upload's path when it is a PNG whose file is there, or null. */
const pngFavicon = (config: PortfolioConfig, exists: (file: string) => boolean) => {
  const icon = faviconFile(config)?.path;
  return icon?.endsWith('.png') && exists(icon) ? icon : null;
};

/**
 * /favicon.ico, which browsers and crawlers ask for whatever the page links: the PNG favicon inside an ICO, or else
 * a 32 px dot in the accent of the default favicon. `read` gives a file of public/.
 */
export const faviconIco = (config: PortfolioConfig, read: (file: string) => Uint8Array, exists = inPublic) => {
  const png = pngFavicon(config, exists);
  return icoFromPng(png ? read(png) : dotPng(faviconTokens(config).accent));
};

/**
 * The files the site writes beside index.html, by `app/[file]/route.ts`. `site.webmanifest` is always there
 * (Next needs at least one), and so is `favicon.ico`; the sitemap needs the site address, and the home-screen icon a PNG favicon
 * whose file is there.
 */
export function files(config: PortfolioConfig, exists = inPublic): string[] {
  return [
    'site.webmanifest',
    'favicon.ico',
    ...(siteUrl(config) ? ['sitemap.xml'] : []),
    ...(pngFavicon(config, exists) ? ['apple-touch-icon.png'] : [])
  ];
}

const TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  svg: 'image/svg+xml'
};

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** One address per language (the main one at the site address, each translation at /<tag>/), its list pages, then each of its blog posts. */
export const sitemap = (config: PortfolioConfig) => {
  const homes = ['', ...(config.translations ?? []).map((t) => `${t.language}/`)];
  const pages = homes.flatMap((home) => [
    home,
    ...listPages(config).map(({ path }) => `${home}${path}`),
    ...posts(config).map(({ post }) => `${home}${postPath(post.slug)}`)
  ]);
  const urls = pages.map((p) => `  <url><loc>${xml(siteUrl(config))}/${p}</loc></url>\n`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`;
};

/** Relative addresses: a browser reads them against the manifest's own address, so a sub-path needs nothing. */
export function manifest(config: PortfolioConfig, exists = inPublic) {
  const icon = faviconFile(config);
  const palette = resolvePalette(config);
  // "Follow the device" has no one colour here; light is the default.
  const bg = palette[config.look.mode === 'dark' ? 'dark' : 'light'].bg;
  return {
    name: config.site.title,
    short_name: config.profile.name,
    description: config.site.description,
    start_url: '.',
    display: 'browser',
    background_color: bg,
    theme_color: bg,
    icons:
      icon && exists(icon.path)
        ? [
            {
              src: icon.path,
              sizes: `${icon.width}x${icon.height}`,
              type: TYPES[icon.path.split('.').pop()!]
            }
          ]
        : []
  };
}

/**
 * The schema.org Person of the page, as the text of a JSON-LD block. `<` is escaped so no text can close the script.
 * No email: a crawler would read it as an invitation the person did not make. sameAs holds the https social links only.
 */
export const personJsonLd = (config: PortfolioConfig) => {
  const { name, headline, socials } = config.profile;
  const url = siteUrl(config);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    ...(headline && { jobTitle: headline }),
    ...(url && { url: `${url}/` }),
    ...(socials.some((s) => s.href.startsWith('https://')) && {
      sameAs: socials.filter((s) => s.href.startsWith('https://')).map((s) => s.href)
    })
  };
  return JSON.stringify(person).replace(/</g, '\\u003c');
};
