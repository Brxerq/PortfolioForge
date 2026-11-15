import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { WritingContent } from '../../writing/schema';
import { Billboard } from './writing-billboard';
import { titleOf } from './tier2-scene';

/** "2026-03-14" or "2026-03" written out in the page's language, the same on server and client (UTC). */
export const longDate = (date: string, locale: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    ...(d ? { day: 'numeric' } : {})
  }).format(Date.UTC(y!, m! - 1, d ?? 1));
};

/** A theatre billboard: the titles stacked and centred, the one in focus lit, its cover glowing behind the stack. */
export default function ForgeWriting({ content, ctx }: VariantProps<WritingContent>) {
  // The two date forms sort as text: "2026-03-14" comes after "2026-03". Each post keeps its index in `items`.
  const posts = content.items
    .map((post, index) => ({
      post,
      index,
      date: longDate(post.date, ctx.language),
      cover: post.cover ? (
        <Picture image={post.cover} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt="" />
      ) : null
    }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date));
  return (
    <Billboard id={ctx.headingId} title={titleOf(ctx, 'writing')} posts={posts} newTab={ctx.strings.section.newTab} />
  );
}
