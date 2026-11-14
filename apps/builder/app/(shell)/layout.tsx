import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { demoConfig } from '@portfolioforge/demo-data';
import { buildTokenCss } from '@portfolioforge/engine';
import '@portfolioforge/themes/classic-fonts';
import '@portfolioforge/ui/ui.css';
import { BUILDER_LANG_SCRIPT } from '../../lib/i18n/script';
import { BUILDER_MODE_SCRIPT } from '../../lib/mode';
import './builder.css';

export const metadata: Metadata = { title: 'PortfolioForge' };

export default function ShellLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* The builder chrome uses the same tokens as the sites it makes. Mode: the OS, or the builder's own switch. */}
        <style dangerouslySetInnerHTML={{ __html: buildTokenCss(demoConfig) }} />
        <script dangerouslySetInnerHTML={{ __html: BUILDER_MODE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: BUILDER_LANG_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
