import type { Metadata } from 'next';
import { dirFor, stringsFor } from '@portfolioforge/engine';
import { basePath } from '../lib/base-path';
import { config } from '../lib/config';
import { NotFoundBody } from '../lib/not-found-body';
import { metadataFor, RootLayout } from '../lib/root';

// The root layout lives in [[...lang]], one per language, so Next's 404 page needs its own <html>.
// The site's own title and icons; no canonical or language links, as this page is not a page of the site.
const { title, icons, manifest } = metadataFor(config);
export const metadata: Metadata = { title, icons, manifest };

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
