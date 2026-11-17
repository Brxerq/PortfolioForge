import type { VariantProps } from '@portfolioforge/engine';
import { WritingList } from '../../writing/variants/classic';
import { cards } from '../posts';
import type { BlogContent } from '../schema';

/** The posts as the Writing list draws its own, each linked to its page on this site. */
export default function Classic({ content, ctx }: VariantProps<BlogContent>) {
  return <WritingList posts={cards(content, ctx.home)} ctx={ctx} />;
}
