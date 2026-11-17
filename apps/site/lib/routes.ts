import type { PortfolioConfig } from '@portfolioforge/schema';
import { posts } from '@portfolioforge/sections';

// Every page of the site lives in `app/[[...lang]]`, the only dynamic segment at the root: `/` and `/<tag>/` are
// the page in each language, `/blog/<slug>/` and `/<tag>/blog/<slug>/` one post in that language. A language tag
// is two or three letters, so it is never `blog`.

/** What the segments of an address name: the language (none for the main one) and the post, if it is one. */
export function routeOf(segments: readonly string[] = []) {
  const language = segments[0] === 'blog' ? undefined : segments[0];
  const rest = language === undefined ? segments : segments.slice(1);
  return { language, slug: rest[0] === 'blog' ? rest[1] : undefined };
}

/** The segments of every page the build writes: each language's page, then each of its posts (no drafts). */
export const routes = (config: PortfolioConfig): string[][] =>
  [[], ...(config.translations ?? []).map((t) => [t.language])].flatMap((home) => [
    home,
    ...posts(config).map(({ post }) => [...home, 'blog', post.slug])
  ]);
