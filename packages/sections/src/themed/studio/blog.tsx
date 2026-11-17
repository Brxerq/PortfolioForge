import type { VariantProps } from '@portfolioforge/engine';
import { cards } from '../../blog/posts';
import type { BlogContent } from '../../blog/schema';
import { StudioPosts } from './writing';

/** The posts as this theme draws Writing, each linked to its page on this site. */
export default function StudioBlog({ content, ctx }: VariantProps<BlogContent>) {
  return <StudioPosts posts={cards(content, ctx.home)} ctx={ctx} kind="blog" />;
}
