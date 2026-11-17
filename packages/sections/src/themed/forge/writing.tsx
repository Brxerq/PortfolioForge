import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { WritingContent } from '../../writing/schema';
import { marks } from '../../hero/rich';
import { Tag } from '@portfolioforge/themes/classic';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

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

/** The posts newest first, each a row: the date at the start, the title large, the summary and tags beside it. */
export default function ForgeWriting({ content, ctx }: VariantProps<WritingContent>) {
  const newTab = ctx.strings.section.newTab;
  // The two date forms sort as text: "2026-03-14" comes after "2026-03". Each post keeps its index in `items`.
  const posts = content.items
    .map((post, index) => ({ post, index }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date));
  return (
    <Scene layout="writing">
      <SceneTitle id={ctx.headingId} title={titleOf(ctx, 'writing')} />
      <ul className="forge-rows">
        {posts.map(({ post, index }) => {
          const external = post.link.startsWith('https://');
          return (
            <li key={index} data-pf-item={index} className="forge-row">
              <p className="forge-label forge-when">
                <time dateTime={post.date}>{longDate(post.date, ctx.language)}</time>
              </p>
              <h3 className="forge-title">
                <a href={post.link} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  <bdi>{marks(post.title)}</bdi>
                  {external ? <span className="sr-only">{newTab}</span> : null}
                </a>
              </h3>
              {post.cover ? (
                <div className="fg-cover">
                  <Picture image={post.cover} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt="" />
                </div>
              ) : null}
              {post.summary ? (
                <p className="forge-body" dir="auto">
                  {marks(post.summary)}
                </p>
              ) : null}
              {post.tags.length ? (
                <ul className="forge-tags">
                  {post.tags.map((tag) => (
                    <li key={tag}>
                      <Tag>{tag}</Tag>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Scene>
  );
}
