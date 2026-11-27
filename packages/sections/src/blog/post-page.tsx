import { Picture, stringsFor } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { Panel, PanelContent, Tag } from '@portfolioforge/themes/classic';
import { marks } from '../hero/rich';
import { Blocks } from './blocks';
import type { PublishedPost } from './posts';

/** "2026-03-14" or "2026-03" written out in the page's language. Calendar dates, so UTC: no time zone moves the day. */
const longDate = (date: string, language: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(language, {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    ...(d ? { day: 'numeric' } : {})
  }).format(Date.UTC(y!, m! - 1, d ?? 1));
};

/**
 * One post as its own page, drawn in place of the sections (`Page`'s children) inside the theme's shell. `config` is
 * the page in its own language already; `home` is that language's page, where the link at the top goes back to the
 * section the post is listed in.
 */
export function PostPage({
  config,
  found: { post, section },
  basePath,
  home
}: {
  config: PortfolioConfig;
  found: PublishedPost;
  basePath: string;
  home: string;
}) {
  const language = config.site.language;
  const back = section.title ?? stringsFor(language).sections.blog ?? 'Blog';
  return (
    <section className="pf-section" data-kind="blog" data-post={post.slug} aria-labelledby="post-title">
      <Panel>
        <PanelContent className="grid grid-cols-[minmax(0,1fr)] gap-4 [overflow-wrap:anywhere]">
          <p className="text-sm">
            <a className="link" href={`${home}blog/`}>
              {back}
            </a>
          </p>
          <header className="grid gap-2">
            <h1
              id="post-title"
              data-slot="panel-title"
              dir="auto"
              className="text-[1.375rem] leading-tight font-semibold tracking-tight text-balance sm:text-[1.75rem]"
            >
              {marks(post.title)}
            </h1>
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              <time dateTime={post.date}>{longDate(post.date, language)}</time>
            </p>
          </header>
          {post.cover ? (
            <Picture
              image={post.cover}
              assets={config.assets}
              basePath={basePath}
              fallbackAlt=""
              className="h-auto w-full rounded-lg border border-line object-cover"
              eager
            />
          ) : null}
          <Blocks blocks={post.body} />
          {post.tags.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {post.tags.map((tag, j) => (
                <li key={j} className="flex">
                  <Tag>{tag}</Tag>
                </li>
              ))}
            </ul>
          ) : null}
        </PanelContent>
      </Panel>
    </section>
  );
}
