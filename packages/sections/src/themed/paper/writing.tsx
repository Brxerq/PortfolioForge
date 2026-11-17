import { Picture, type SectionContext, type VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { SectionKind } from '@portfolioforge/schema';
import { newestFirst, type Listed } from '../../writing/order';
import type { WritingContent } from '../../writing/schema';
import { PaperHeading, PaperPanel, RunIn } from './kit';
import { NewTab, outside } from './tier2-kit';

type Post = WritingContent['items'][number];

function Headline({ post, ctx }: { post: Post; ctx: SectionContext }) {
  return (
    <a href={post.link} className="pp-plain" {...outside(post.link)}>
      {marks(post.title)}
      <NewTab href={post.link} ctx={ctx} />
    </a>
  );
}

/** "2026-03-14" or "2026-03" in the page's language. Calendar dates, so UTC: no time zone moves the day. */
const Dateline = ({ date, language }: { date: string; language: string }) => (
  <p className="pp-label p2-figures">
    <time dateTime={date}>
      {new Intl.DateTimeFormat(language, {
        day: date.length > 7 ? 'numeric' : undefined,
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
      }).format(new Date(`${date.length > 7 ? date : `${date}-01`}T00:00:00Z`))}
    </time>
  </p>
);

/** A front page: the newest post as the lead story across the columns, the rest as briefs in the column grid. */
export default function PaperWriting({ content, ctx }: VariantProps<WritingContent>) {
  return <PaperPosts posts={newestFirst(content.items)} ctx={ctx} />;
}

/** The list itself, for posts already in order: the blog section draws its posts with it too. */
export function PaperPosts({
  posts,
  ctx,
  kind = 'writing'
}: {
  posts: Listed[];
  ctx: SectionContext;
  /** The kind whose name is the heading when the section has no title of its own. */
  kind?: SectionKind;
}) {
  const [lead, ...briefs] = posts;
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind={kind} />
      {lead ? (
        <article data-pf-item={lead.index} className="p2-lead">
          <h3 className="p2-lead-title">
            <Headline post={lead.post} ctx={ctx} />
          </h3>
          <Dateline date={lead.post.date} language={ctx.language} />
          {lead.post.cover ? (
            <figure className="pp-plate">
              <Picture image={lead.post.cover} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt="" />
            </figure>
          ) : null}
          {lead.post.summary ? (
            <p dir="auto" className="pp-standfirst">
              {marks(lead.post.summary)}
            </p>
          ) : null}
          <RunIn items={lead.post.tags} />
        </article>
      ) : null}
      {briefs.length ? (
        <ul className="p2-briefs">
          {briefs.map(({ post, index }) => (
            <li key={index} data-pf-item={index} className="p2-brief">
              <h3 className="pp-title">
                <Headline post={post} ctx={ctx} />
              </h3>
              <Dateline date={post.date} language={ctx.language} />
              {/* Briefs keep two lines of the summary, not one: a single line cut most demo summaries mid-phrase. */}
              {post.summary ? (
                <p dir="auto" className="p2-clamp">
                  {marks(post.summary)}
                </p>
              ) : null}
              <RunIn items={post.tags} />
            </li>
          ))}
        </ul>
      ) : null}
    </PaperPanel>
  );
}
