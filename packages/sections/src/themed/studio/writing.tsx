import { Picture, type VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { WritingContent } from '../../writing/schema';
import { Board, Sticker, away } from './tier2-board';

/** Newest first: a row per post, the date at the start, the title linked, the summary and the cover. */
export default function StudioWriting({ content, ctx }: VariantProps<WritingContent>) {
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
  // The two date forms sort as text: "2026-03-14" comes after "2026-03". Each post keeps its index in `items`.
  const posts = content.items
    .map((post, index) => ({ post, index }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date));
  return (
    <Board ctx={ctx} kind="writing">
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
                  {post.link.startsWith('https://') ? (
                    <span className="sr-only">{ctx.strings.section.newTab}</span>
                  ) : null}
                </a>
              </h3>
              {post.summary ? (
                <p className="st-clamp" dir="auto">
                  {marks(post.summary)}
                </p>
              ) : null}
              {post.tags.length ? (
                <ul className="st-tags">
                  {post.tags.map((tag) => (
                    <li key={tag}>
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
