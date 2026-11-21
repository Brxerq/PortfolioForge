import { Picture, type SectionContext, type VariantProps } from '@portfolioforge/engine';
import { Panel, PanelHeading, Tag } from '@portfolioforge/themes/classic';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import { newestFirst, type Listed } from '../order';
import type { WritingContent } from '../schema';

export default function Classic({ content, ctx }: VariantProps<WritingContent>) {
  return <WritingList posts={newestFirst(content.items)} ctx={ctx} />;
}

/** The list itself, for posts already in order: the blog section draws its posts with it too. */
export function WritingList({ posts, ctx }: { posts: Listed[]; ctx: SectionContext }) {
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={ctx.title ?? ''} sup={posts.length} />
      <ul>
        {posts.map(({ post, index }) => {
          const external = isHttps(post.link);
          return (
            <li
              key={index}
              data-pf-item={index}
              className="flex gap-4 border-b border-line p-4 transition-[background-color] duration-150 ease-out last:border-b-0 hover:bg-accent-muted"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <h3 className="leading-snug font-medium text-balance">
                    <a
                      href={post.link}
                      className="text-foreground no-underline hover:underline"
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {marks(post.title)}
                      {external ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                    </a>
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground tabular-nums">
                    <time dateTime={post.date}>{post.date}</time>
                  </p>
                </div>
                {post.summary ? (
                  <p className="text-sm text-pretty text-muted-foreground">
                    <bdi>{marks(post.summary)}</bdi>
                  </p>
                ) : null}
                {post.tags.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag, j) => (
                      <li key={j} className="flex">
                        <Tag>{tag}</Tag>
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
                  className="hidden h-20 w-32 shrink-0 rounded-lg border border-line object-cover sm:block"
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
