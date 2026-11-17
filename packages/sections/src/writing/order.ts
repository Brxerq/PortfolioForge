import type { WritingContent } from './schema';

/** A post with its index in the content's `items` (`data-pf-item`), whatever its place on the page. */
export type Listed = { post: WritingContent['items'][number]; index: number };

/** Newest first. The two date forms sort as text: "2026-03-14" comes after "2026-03". */
export const newestFirst = (items: WritingContent['items']): Listed[] =>
  items.map((post, index) => ({ post, index })).sort((a, b) => b.post.date.localeCompare(a.post.date));
