import { Picture, type SectionContext, type VariantProps } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { newestFirst, type Listed } from '../../writing/order';
import type { WritingContent } from '../../writing/schema';
import { marks } from '../../hero/rich';
import { Tag } from '@portfolioforge/themes/classic';
import { isHttps } from '@portfolioforge/schema/marks';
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
  return <ForgePosts posts={newestFirst(content.items)} ctx={ctx} />;
}

/** The list itself, for posts already in order: the blog section draws its posts with it too. */
export function ForgePosts({
  posts,
  ctx,
  kind = 'writing'
}: {
  posts: Listed[];
  ctx: SectionContext;
  /** The kind whose name is the heading when the section has no title of its own. */
  kind?: SectionKind;
}) {
  const newTab = ctx.strings.section.newTab;
  return (
    <Scene layout="writing">
      <SceneTitle id={ctx.headingId} title={titleOf(ctx, kind)} />
      <ul className="forge-rows">
        {posts.map(({ post, index }) => {
          const external = isHttps(post.link);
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
                  {post.tags.map((tag, j) => (
                    <li key={j}>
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
