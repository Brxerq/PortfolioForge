import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { WritingContent } from '../../writing/schema';
import { Board, Sticker, away, tones } from './tier2-board';

/** Wide tiles, newest first: a date stamp (month over day), the title large, the cover on its own plate beside it. */
export default function StudioWriting({ content, ctx, tokens }: VariantProps<WritingContent>) {
  // The stamp's parts in the page's language. UTC, so the day never moves with the reader's time zone.
  const part = (date: Date, option: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(ctx.language, { ...option, timeZone: 'UTC' }).format(date);
  const tone = tones(tokens);
  // The two date forms sort as text: "2026-03-14" comes after "2026-03". Each post keeps its index in `items`.
  const posts = content.items
    .map((post, index) => ({ post, index }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date));
  return (
    <Board ctx={ctx} kind="writing" count={posts.length}>
      <ul className="sb-items" role="list">
        {posts.map(({ post, index }, i) => {
          const [year, month, day] = post.date.split('-').map(Number);
          const date = new Date(Date.UTC(year!, month! - 1, day ?? 1));
          return (
            <li key={index} data-pf-item={index} data-tile="w" className="sb-post" data-tone={tone(i)}>
              <time dateTime={post.date} className="sb-stamp">
                <span>{part(date, { month: 'short' })}</span>
                <span className="sb-stamp-big">{part(date, day ? { day: 'numeric' } : { year: 'numeric' })}</span>
                {day ? <span>{part(date, { year: 'numeric' })}</span> : null}
              </time>
              <div className="sb-post-text">
                <h3 className="st-title">
                  <a href={post.link} className="st-cover-link" {...away(post.link)}>
                    <bdi>{post.title}</bdi>
                    {post.link.startsWith('https://') ? (
                      <span className="sr-only">{ctx.strings.section.newTab}</span>
                    ) : null}
                  </a>
                </h3>
                {post.summary ? (
                  <p className="sb-clamp" dir="auto">
                    {post.summary}
                  </p>
                ) : null}
                {post.tags.length ? (
                  <ul className="st-stickers sb-row">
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
                  className="sb-post-cover"
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </Board>
  );
}
