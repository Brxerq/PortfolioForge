import type { ReactNode } from 'react';
import '@portfolioforge/engine/page.css';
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
import './preview.css';

export const metadata = { title: 'Preview', robots: { index: false } };

// Its own root layout, so the builder's styles never leak into the portfolio and back.
export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
