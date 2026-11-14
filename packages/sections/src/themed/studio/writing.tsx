import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import type { WritingContent } from '../../writing/schema';
import { Board, Sticker, away, tones } from './tier2-board';

/** Wide tiles, newest first: a date stamp (month over day), the title large, the cover on its own plate beside it. */
export default function StudioWriting({ content, ctx, tokens }: VariantProps<WritingContent>) {
  const months = (ctx.words as Words).writingMonths.split(',');
  const tone = tones(tokens);
  // The two date forms sort as text: "2026-03-14" comes after "2026-03". Each post keeps its index in `items`.
  const posts = content.items
    .map((post, index) => ({ post, index }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date));
  return (
    <Board ctx={ctx} kind="writing" count={posts.length}>
      <ul className="sb-items">
        {posts.map(({ post, index }, i) => {
          const [year, month, day] = post.date.split('-');
          return (
            <li key={index} data-pf-item={index} data-tile="w" className="sb-post" data-tone={tone(i)}>
              <time dateTime={post.date} className="sb-stamp">
                <span>{months[Number(month) - 1]}</span>
                <span className="sb-stamp-big">{day ? Number(day) : year}</span>
                {day ? <span>{year}</span> : null}
              </time>
              <div className="sb-post-text">
                <h3 className="st-title sb-big">
                  <a href={post.link} className="st-cover-link" {...away(post.link)}>
                    {post.title}
                    {post.link.startsWith('https://') ? (
                      <span className="sr-only">{ctx.strings.section.newTab}</span>
                    ) : null}
                  </a>
                </h3>
                {post.summary ? <p className="sb-clamp">{post.summary}</p> : null}
                {post.tags.length ? (
                  <ul className="st-stickers sb-row">
                    {post.tags.map((tag) => (
                      <li key={tag}>
                        <Sticker>{tag}</Sticker>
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
