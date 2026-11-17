import type { VariantProps } from '@portfolioforge/engine';
import type { WritingContent } from '../../writing/schema';
import { marks } from '../../hero/rich';
import { Out, Output, Step } from './tier2-kit';

/** The posts, newest first, as a timeline: the title a link, the date dim beside it, the summary and the tags. */
export default function TerminalWriting({ content, ctx }: VariantProps<WritingContent>) {
  // The two date forms sort as text: "2026-03-14" comes after "2026-03". Each post keeps its index in `items`.
  const posts = content.items
    .map((post, index) => ({ post, index }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date));
  return (
    <Output ctx={ctx}>
      <ol className="term-out term-log">
        {posts.map(({ post, index }) => (
          <Step
            key={index}
            index={index}
            title={<Out href={post.link} label={<bdi>{marks(post.title)}</bdi>} newTab={ctx.strings.section.newTab} />}
            when={<time dateTime={post.date}>{post.date}</time>}
          >
            {post.summary ? (
              <p className="term-step-text" dir="auto">
                {marks(post.summary)}
              </p>
            ) : null}
            {post.tags.length ? (
              <p className="term-trail">
                {post.tags.map((tag) => (
                  <span key={tag} data-slot="tag">
                    {tag}
                  </span>
                ))}
              </p>
            ) : null}
          </Step>
        ))}
      </ol>
    </Output>
  );
}
