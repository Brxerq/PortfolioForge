import type { VariantProps } from '@portfolioforge/engine';
import { cards } from '../../blog/posts';
import type { BlogContent } from '../../blog/schema';
import { PaperPosts } from './writing';

/** The posts as this theme draws Writing, each linked to its page on this site. */
export default function PaperBlog({ content, ctx }: VariantProps<BlogContent>) {
  return <PaperPosts posts={cards(content, ctx.home)} ctx={ctx} kind="blog" />;
}
