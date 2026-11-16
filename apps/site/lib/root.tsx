import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { buildTokenCss, htmlAttributes, PREPAINT_SCRIPT, translateConfig } from '@portfolioforge/engine';
import '@portfolioforge/engine/page.css';
import '@portfolioforge/engine/print.css';
import '@portfolioforge/decor/decor.css';
import '@portfolioforge/themes/themes.css';
import '@portfolioforge/themes/classic.css';
import '@portfolioforge/themes/terminal.css';
import '@portfolioforge/themes/forge.css';
import '@portfolioforge/themes/paper.css';
import '@portfolioforge/themes/studio.css';
import '@portfolioforge/themes/classic-fonts';
import '@portfolioforge/themes/paper-fonts';
import '@portfolioforge/themes/studio-fonts';
import { siteAddress, type PortfolioConfig } from '@portfolioforge/schema';
import { basePath } from './base-path';
import { defaultFavicon, files, personJsonLd } from './site-files';
import { registry } from '@portfolioforge/sections';

// Uploads are files in /uploads. An icon or share image that is a built-in picture has no file, so it is skipped.
const file = (config: PortfolioConfig, image: PortfolioConfig['site']['favicon']) => {
  const meta = image && config.assets[image.asset];
  return meta
    ? { url: `/${meta.path}`, width: meta.width, height: meta.height, alt: meta.decorative ? '' : meta.alt }
    : null;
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
  const share = site.url ? file(config, site.ogImage) : null;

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
    openGraph: { type: 'website', title: site.title, description: site.description, ...(share && { images: [share] }) },
    twitter: {
      card: share ? 'summary_large_image' : 'summary',
      title: site.title,
      description: site.description,
      ...(share && { images: [share.url] })
    }
  };
}

export function RootLayout({
  config: main,
  language = main.site.language,
  children
}: {
  config: PortfolioConfig;
  language?: string;
  children: ReactNode;
}) {
  const config = translateConfig(main, language, registry);
  return (
    // The pre-paint script may set data-mode before React loads.
    <html {...htmlAttributes(config)} suppressHydrationWarning>
      <head>
        {/* The two allowed inline blocks (docs/tokens.md): token CSS built from validated values, and a fixed script. */}
        <style dangerouslySetInnerHTML={{ __html: buildTokenCss(config) }} />
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
        {/* Third inline block: the Person as JSON-LD, built by personJsonLd (docs/tokens.md). */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd(config) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
