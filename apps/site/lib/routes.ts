import type { PortfolioConfig } from '@portfolioforge/schema';
import { listPages, posts } from '@portfolioforge/sections';

// Every page of the site lives in `app/[[...lang]]`, the only dynamic segment at the root: `/` and `/<tag>/` are
// the page in each language, `/blog/` the blog's list, `/<id>/` a section's own page and `/blog/<slug>/` one post,
// each also under `/<tag>/`. `pnpm validate` keeps a section's own page off `blog` and off every language tag.

/** What the segments of an address name: the language (none for the main one), and the post or list page if any. */
export function routeOf(config: PortfolioConfig, segments: readonly string[] = []) {
  const tags = (config.translations ?? []).map((t) => t.language);
  const language = segments[0] !== undefined && tags.includes(segments[0]) ? segments[0] : undefined;
  const rest = language === undefined ? segments : segments.slice(1);
  const slug = rest[0] === 'blog' ? rest[1] : undefined;
  const list = slug === undefined && rest[0] ? listPages(config).find((p) => p.path === `${rest[0]}/`) : undefined;
  return { language, slug, list };
}

/** The segments of every page the build writes: each language's page, its list pages, then its posts (no drafts). */
export const routes = (config: PortfolioConfig): string[][] =>
  [[], ...(config.translations ?? []).map((t) => [t.language])].flatMap((home) => [
    home,
    ...listPages(config).map(({ path }) => [...home, path.slice(0, -1)]),
    ...posts(config).map(({ post }) => [...home, 'blog', post.slug])
  ]);
