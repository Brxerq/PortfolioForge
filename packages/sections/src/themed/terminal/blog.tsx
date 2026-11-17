import type { VariantProps } from '@portfolioforge/engine';
import { cards } from '../../blog/posts';
import type { BlogContent } from '../../blog/schema';
import { TerminalPosts } from './writing';

/** The posts as this theme draws Writing, each linked to its page on this site. */
export default function TerminalBlog({ content, ctx }: VariantProps<BlogContent>) {
  return <TerminalPosts posts={cards(content, ctx.home)} ctx={ctx} />;
}
