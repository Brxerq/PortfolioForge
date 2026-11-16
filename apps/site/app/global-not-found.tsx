import type { Metadata } from 'next';
import { dirFor, stringsFor } from '@portfolioforge/engine';
import { basePath } from '../lib/base-path';
import { config } from '../lib/config';
import { NotFoundBody } from '../lib/not-found-body';
import { RootLayout } from '../lib/root';

// The root layout lives in [[...lang]], one per language, so Next's 404 page needs its own <html>.
export const metadata: Metadata = { title: config.site.title };

export default function NotFound() {
  const texts = [config.site.language, ...(config.translations ?? []).map((t) => t.language)].map((tag) => {
    const s = stringsFor(tag);
    return { tag, dir: dirFor(tag), title: s.section.notFound, home: s.shell.home };
  });
  return (
    <RootLayout config={config}>
      <NotFoundBody texts={texts} basePath={basePath} />
    </RootLayout>
  );
}
