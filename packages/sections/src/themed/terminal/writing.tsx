import type { VariantProps } from '@portfolioforge/engine';
import type { WritingContent } from '../../writing/schema';
import { external, HashTag, Output } from './tier2-kit';

/** `ls -t posts/ | head`: newest first, the date in a fixed column, the title, then a dim summary and `#tags`. */
export default function TerminalWriting({ content, ctx }: VariantProps<WritingContent>) {
  // The two date forms sort as text: "2026-03-14" comes after "2026-03". Each post keeps its index in `items`.
  const posts = content.items
    .map((post, index) => ({ post, index }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date));
  return (
    <Output ctx={ctx} command="ls -t posts/ | head">
      <ul className="term2-list-tight">
        {posts.map(({ post, index }) => (
          <li key={index} data-pf-item={index} className="term2-row term2-post">
            <bdi dir="ltr" className="term-dim">
              <time dateTime={post.date}>{post.date}</time>
            </bdi>
            <div className="min-w-0">
              <h3 className="term2-name">
                <a href={post.link} {...external(post.link)}>
                  <bdi>{post.title}</bdi>
                  {post.link.startsWith('https://') ? (
                    <span className="sr-only">{ctx.strings.section.newTab}</span>
                  ) : null}
                </a>
              </h3>
              {post.summary ? (
                <p className="term-dim" dir="auto">
                  {post.summary}
                </p>
              ) : null}
              {post.tags.length ? (
                <ul className="term-tags">
                  {post.tags.map((tag) => (
                    <li key={tag}>
                      <HashTag>{tag}</HashTag>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Output>
  );
}
