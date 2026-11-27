import type { Metadata } from 'next';
import { dirFor, stringsFor, visitorThemes } from '@portfolioforge/engine';
import { getTheme } from '@portfolioforge/themes';
import { basePath } from '../lib/base-path';
import { config } from '../lib/config';
import { NotFoundBody } from '../lib/not-found-body';
import { metadataFor, RootLayout } from '../lib/root';

// The root layout lives in [[...lang]], one per language, so Next's 404 page needs its own <html>.
// The site's icons, and a title that says the page was not found; no canonical or language links, as this page is not
// a page of the site.
const { icons, manifest } = metadataFor(config);
const notFound = stringsFor(config.site.language).section.notFound;
export const metadata: Metadata = { title: `${notFound} · ${config.site.title}`, icons, manifest };

export default function NotFound() {
  const texts = [config.site.language, ...(config.translations ?? []).map((t) => t.language)].map((tag) => {
    const s = stringsFor(tag);
    return { tag, dir: dirFor(tag), title: s.section.notFound, home: s.shell.home, shell: s.shell };
  });
  // The page's own theme first, as on the page; one theme alone draws no switch.
  const extras = visitorThemes(config);
  const themes =
    extras.length > 0 ? [getTheme(config.look.theme), ...extras].map(({ id, label }) => ({ id, label })) : [];
  return (
    <RootLayout config={config}>
      <NotFoundBody texts={texts} basePath={basePath} themes={themes} />
    </RootLayout>
  );
}
