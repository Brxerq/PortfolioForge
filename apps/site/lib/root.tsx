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
import type { PortfolioConfig } from '@portfolioforge/schema';
import { personJsonLd } from './site-files';
import { registry } from '@portfolioforge/sections';

export { metadataFor } from './metadata';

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
