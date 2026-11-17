import type { VariantProps } from '@portfolioforge/engine';
import { cards } from '../../blog/posts';
import type { BlogContent } from '../../blog/schema';
import { ForgePosts } from './writing';

/** The posts as this theme draws Writing, each linked to its page on this site. */
export default function ForgeBlog({ content, ctx }: VariantProps<BlogContent>) {
  return <ForgePosts posts={cards(content, ctx.home)} ctx={ctx} kind="blog" />;
}
