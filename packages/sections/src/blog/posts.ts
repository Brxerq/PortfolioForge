import type { PortfolioConfig } from '@portfolioforge/schema';
import type { Listed } from '../writing/order';
import { blogSchema, type BlogContent, type BlogPost } from './schema';

/** A post's address under its language's page: `blog/<slug>/`. */
export const postPath = (slug: string) => `blog/${slug}/`;

/**
 * The posts as the writing list draws them: no drafts, newest first, each linked to its own page under `home` (the
 * address of this language's page). Each keeps its index in `items`, so a click in the builder picks that post.
 */
export const cards = (content: BlogContent, home: string): Listed[] =>
  content.items
    .map((post, index) => ({ post, index }))
    .filter(({ post }) => !post.draft)
    .sort((a, b) => b.post.date.localeCompare(a.post.date))
    .map(({ post, index }) => ({
      index,
      post: {
        title: post.title,
        link: `${home}${postPath(post.slug)}`,
        date: post.date,
        tags: post.tags,
        ...(post.summary !== undefined && { summary: post.summary }),
        ...(post.cover && { cover: post.cover })
      }
    }));

/** A post that has a page, with the section it is listed in. */
export type PublishedPost = { section: { id: string; title: string | undefined }; post: BlogPost };

/**
 * Every post that gets a page: the posts of the enabled blog sections, without drafts. The one list behind the
 * site's pages, its sitemap and the export's checks. `renderIssues` refuses one slug in two sections.
 */
export function posts(config: PortfolioConfig): PublishedPost[] {
  return config.sections.flatMap((s) => {
    if (s.kind !== 'blog' || !s.enabled) return [];
    const parsed = blogSchema.safeParse(s.content);
    if (!parsed.success) return [];
    const section = { id: s.id, title: s.title };
    return parsed.data.items.filter((post) => !post.draft).map((post) => ({ section, post }));
  });
}
