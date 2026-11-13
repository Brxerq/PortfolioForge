import { resolvePalette } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';

/** The site address with no slash at the end, or '' without one. */
export const siteUrl = (config: PortfolioConfig) => (config.site.url ?? '').replace(/\/+$/, '');

/** The favicon upload, when it is a file (a built-in picture has none). */
export const faviconFile = (config: PortfolioConfig) => {
  const id = config.site.favicon?.asset;
  return (id && config.assets[id]) || null;
};

/**
 * The files the site writes beside index.html, by `app/[file]/route.ts`. `site.webmanifest` is always there
 * (Next needs at least one); the sitemap needs the site address, and the home-screen icon a PNG favicon.
 */
export function files(config: PortfolioConfig): string[] {
  return [
    'site.webmanifest',
    ...(siteUrl(config) ? ['sitemap.xml'] : []),
    ...(faviconFile(config)?.path.endsWith('.png') ? ['apple-touch-icon.png'] : [])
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

export const sitemap = (config: PortfolioConfig) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${xml(siteUrl(config))}/</loc></url>\n</urlset>\n`;

/** Relative addresses: a browser reads them against the manifest's own address, so a sub-path needs nothing. */
export function manifest(config: PortfolioConfig) {
  const icon = faviconFile(config);
  const { light } = resolvePalette(config);
  return {
    name: config.site.title,
    short_name: config.profile.name,
    description: config.site.description,
    start_url: '.',
    display: 'browser',
    background_color: light.bg,
    theme_color: light.bg,
    icons: icon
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
