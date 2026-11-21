import type { SectionContext, VariantProps } from '@portfolioforge/engine';
import { newestFirst, type Listed } from '../../writing/order';
import type { WritingContent } from '../../writing/schema';
import { marks } from '../../hero/rich';
import { Out, Output, Step } from './tier2-kit';

/** The posts, newest first, as a timeline: the title a link, the date dim beside it, the summary and the tags. */
export default function TerminalWriting({ content, ctx }: VariantProps<WritingContent>) {
  return <TerminalPosts posts={newestFirst(content.items)} ctx={ctx} />;
}

/** The list itself, for posts already in order: the blog section draws its posts with it too. */
export function TerminalPosts({ posts, ctx }: { posts: Listed[]; ctx: SectionContext }) {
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
                {post.tags.map((tag, j) => (
                  <span key={j} data-slot="tag">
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
