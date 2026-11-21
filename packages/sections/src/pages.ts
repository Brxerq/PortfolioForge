import { hasOwnPage, type PortfolioConfig } from '@portfolioforge/schema';
import { posts } from './blog/posts';

/** A page of the site that draws sections alone and in full: its address under its language's page, and the ids. */
export type ListPage = { path: string; ids: string[] };

/**
 * The list pages: `blog/` with every enabled blog section that has a post that is not a draft (when there is one),
 * then `<id>/` for each section with its own page (`hasOwnPage`). The one list behind the site's pages, its sitemap and the export's checks.
 */
export function listPages(config: PortfolioConfig): ListPage[] {
  const blogs = [...new Set(posts(config).map((p) => p.section.id))];
  return [
    ...(blogs.length ? [{ path: 'blog/', ids: blogs }] : []),
    ...config.sections.filter(hasOwnPage).map((s) => ({ path: `${s.id}/`, ids: [s.id] }))
  ];
}
