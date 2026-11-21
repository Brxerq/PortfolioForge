import { Picture, type SectionContext, type VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { SectionKind } from '@portfolioforge/schema';
import { isHttps } from '@portfolioforge/schema/marks';
import { newestFirst, type Listed } from '../../writing/order';
import type { WritingContent } from '../../writing/schema';
import { Board, Sticker, away } from './tier2-board';

/** Newest first: a row per post, the date at the start, the title linked, the summary and the cover. */
export default function StudioWriting({ content, ctx }: VariantProps<WritingContent>) {
  return <StudioPosts posts={newestFirst(content.items)} ctx={ctx} />;
}

/** The list itself, for posts already in order: the blog section draws its posts with it too. */
export function StudioPosts({
  posts,
  ctx,
  kind = 'writing'
}: {
  posts: Listed[];
  ctx: SectionContext;
  /** The kind whose name is the heading when the section has no title of its own. */
  kind?: SectionKind;
}) {
  // UTC, so the day never moves with the reader's time zone.
  const when = (date: string) => {
    const [year, month, day] = date.split('-').map(Number);
    return new Intl.DateTimeFormat(ctx.language, {
      ...(day ? { day: 'numeric' } : {}),
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(Date.UTC(year!, month! - 1, day ?? 1)));
  };
  return (
    <Board ctx={ctx} kind={kind}>
      <ul className="st-rows" role="list">
        {posts.map(({ post, index }) => (
          <li key={index} data-pf-item={index} className="st-row st-post">
            <time dateTime={post.date} className="st-row-lead st-meta">
              {when(post.date)}
            </time>
            <div className="st-row-body">
              <h3 className="st-pos-title">
                <a href={post.link} {...away(post.link)}>
                  <bdi>{marks(post.title)}</bdi>
                  {isHttps(post.link) ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                </a>
              </h3>
              {post.summary ? (
                <p className="st-clamp" dir="auto">
                  {marks(post.summary)}
                </p>
              ) : null}
              {post.tags.length ? (
                <ul className="st-tags">
                  {post.tags.map((tag, j) => (
                    <li key={j}>
                      <Sticker>
                        <bdi>{tag}</bdi>
                      </Sticker>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            {post.cover ? (
              <Picture
                image={post.cover}
                assets={ctx.assets}
                basePath={ctx.basePath}
                fallbackAlt=""
                className="st-post-cover"
              />
            ) : null}
          </li>
        ))}
      </ul>
    </Board>
  );
}
