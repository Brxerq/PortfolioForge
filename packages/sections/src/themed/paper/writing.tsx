import { Picture, type SectionContext, type VariantProps } from '@portfolioforge/engine';
import { Tag } from '@portfolioforge/themes/classic';
import type { WritingContent } from '../../writing/schema';
import { NewTab, outside, PaperHeading } from './tier2-kit';

type Post = WritingContent['items'][number];

function Tags({ tags }: { tags: string[] }) {
  return tags.length ? (
    <ul className="p2-tags">
      {tags.map((tag) => (
        <li key={tag}>
          <Tag className="p2-tag">{tag}</Tag>
        </li>
      ))}
    </ul>
  ) : null;
}

function Headline({ post, ctx }: { post: Post; ctx: SectionContext }) {
  return (
    <a href={post.link} {...outside(post.link)}>
      {post.title}
      <NewTab href={post.link} ctx={ctx} />
    </a>
  );
}

const Dateline = ({ date }: { date: string }) => (
  <p className="p2-label p2-figures">
    <time dateTime={date} dir="ltr">
      {date}
    </time>
  </p>
);

/** A front page: the newest post as the lead story across the columns, the rest as briefs in the column grid. */
export default function PaperWriting({ content, ctx }: VariantProps<WritingContent>) {
  // The two date forms sort as text: "2026-03-14" comes after "2026-03". Each post keeps its index for data-pf-item.
  const [lead, ...briefs] = content.items
    .map((post, index) => ({ post, index }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date));
  return (
    <div data-slot="panel" className="p2">
      <PaperHeading ctx={ctx} kind="writing" />
      {lead ? (
        <article data-pf-item={lead.index} className="p2-entry p2-lead">
          <h3 className="p2-lead-title">
            <Headline post={lead.post} ctx={ctx} />
          </h3>
          <Dateline date={lead.post.date} />
          {lead.post.cover ? (
            <figure className="p2-plate">
              <Picture
                image={lead.post.cover}
                assets={ctx.assets}
                basePath={ctx.basePath}
                fallbackAlt=""
                className="p2-plate-img"
              />
            </figure>
          ) : null}
          {lead.post.summary ? <p className="p2-standfirst">{lead.post.summary}</p> : null}
          <Tags tags={lead.post.tags} />
        </article>
      ) : null}
      {briefs.length ? (
        <ul className="p2-briefs">
          {briefs.map(({ post, index }) => (
            <li key={index} data-pf-item={index} className="p2-entry p2-brief">
              <h3 className="p2-item-title">
                <Headline post={post} ctx={ctx} />
              </h3>
              <Dateline date={post.date} />
              {post.summary ? <p className="p2-body p2-one-line">{post.summary}</p> : null}
              <Tags tags={post.tags} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
