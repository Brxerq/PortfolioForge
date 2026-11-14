import type { VariantProps } from '@portfolioforge/engine';
import { Tag } from '@portfolioforge/themes/classic';
import type { OpenSourceContent } from '../../open-source/schema';
import { NewTab, outside, PaperHeading, words } from './tier2-kit';

/** "owner/name" from a repository link. A link that is not a web address shows as it is. */
const repoPath = (href: string) => (URL.canParse(href) ? new URL(href).pathname.replace(/^\/|\/$/g, '') : '') || href;

/** Classifieds: dense small columns; name in bold small caps, language in italic, the page as "see also". */
export default function PaperOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  const w = words(ctx);
  return (
    <div data-slot="panel" className="p2">
      <PaperHeading ctx={ctx} kind="open-source" />
      <ul className="p2-classifieds">
        {content.items.map((repo, i) => (
          <li key={i} data-pf-item={i} className="p2-entry p2-ad">
            <h3 className="p2-ad-name">
              <a href={repo.href} {...outside(repo.href)}>
                {repo.name}
                <NewTab href={repo.href} ctx={ctx} />
              </a>
            </h3>
            <p className="p2-ad-meta">
              <Tag className="p2-tag p2-italic">{repo.language}</Tag>{' '}
              <bdi dir="ltr" className="p2-label">
                {repoPath(repo.href)}
              </bdi>
            </p>
            {repo.description ? <p className="p2-body">{repo.description}</p> : null}
            {repo.page ? (
              <p className="p2-label">
                <a href={repo.page} className="p2-more" {...outside(repo.page)}>
                  {w.osSeeAlso}
                  <span className="sr-only">: {repo.name}</span>
                  <span aria-hidden className="p2-arrow">
                    {' '}
                    →
                  </span>
                  <NewTab href={repo.page} ctx={ctx} />
                </a>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
