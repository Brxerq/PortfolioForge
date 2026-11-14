import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { buildTokenCss, htmlAttributes, PREPAINT_SCRIPT } from '@portfolioforge/engine';
import '@portfolioforge/engine/page.css';
import '@portfolioforge/decor/decor.css';
import '@portfolioforge/themes/themes.css';
import '@portfolioforge/themes/classic.css';
import '@portfolioforge/themes/terminal.css';
import '@portfolioforge/themes/forge.css';
import '@portfolioforge/themes/classic-fonts';
import { basePath } from '../lib/base-path';
import { config } from '../lib/config';
import { files } from '../lib/site-files';

const { site } = config;
// Uploads are files in /uploads. An icon or share image that is a built-in picture has no file, so it is skipped.
const file = (image: typeof site.favicon) => {
  const meta = image && config.assets[image.asset];
  return meta
    ? { url: `/${meta.path}`, width: meta.width, height: meta.height, alt: meta.decorative ? '' : meta.alt }
    : null;
};
const icon = file(site.favicon);
// The home-screen icon is the favicon PNG copied at build time; without that copy there is no apple icon link.
const apple = files(config).includes('apple-touch-icon.png');
// Crawlers need a full address for the share image, so it needs the site address.
const share = site.url ? file(site.ogImage) : null;

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  ...(site.url && { metadataBase: new URL(site.url), alternates: { canonical: '/' } }),
  // Next adds the base path to its own files only. The share image gets it from the site address instead.
  ...(icon && {
    icons: { icon: `${basePath}${icon.url}`, ...(apple && { apple: `${basePath}/apple-touch-icon.png` }) }
  }),
  manifest: `${basePath}/site.webmanifest`,
  openGraph: { type: 'website', title: site.title, description: site.description, ...(share && { images: [share] }) },
  twitter: {
    card: share ? 'summary_large_image' : 'summary',
    title: site.title,
    description: site.description,
    ...(share && { images: [share.url] })
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The pre-paint script may set data-mode before React loads.
    <html {...htmlAttributes(config)} suppressHydrationWarning>
      <head>
        {/* The two allowed inline blocks (docs/tokens.md): token CSS built from validated values, and a fixed script. */}
        <style dangerouslySetInnerHTML={{ __html: buildTokenCss(config) }} />
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
