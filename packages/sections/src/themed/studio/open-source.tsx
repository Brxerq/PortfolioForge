import type { VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { OpenSourceContent } from '../../open-source/schema';
import { Board, Sticker } from './tier2-board';

/** "owner/name" from a repository link. A link that is not a web address shows as it is. */
const repoPath = (href: string) => (URL.canParse(href) ? new URL(href).pathname.replace(/^\/|\/$/g, '') : '') || href;

/** A row per repository: the name large and linked, its path, what it does, its language and its page. */
export default function StudioOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  const t = ctx.strings.section;
  return (
    <Board ctx={ctx} kind="open-source">
      <ul className="st-rows" role="list">
        {content.items.map((repo, i) => (
          <li key={i} data-pf-item={i} className="st-row">
            <div className="st-row-lead">
              <h3 className="st-row-title">
                <a href={repo.href} target="_blank" rel="noopener noreferrer">
                  <bdi>{repo.name}</bdi>
                  <span className="sr-only">{t.newTab}</span>
                </a>
              </h3>
              <p className="st-meta" dir="ltr">
                {repoPath(repo.href)}
              </p>
            </div>
            <div className="st-row-body">
              {repo.description ? <p dir="auto">{marks(repo.description)}</p> : null}
              <div className="st-tags">
                <Sticker>
                  <bdi>{repo.language}</bdi>
                </Sticker>
                {repo.page ? (
                  <a href={repo.page} target="_blank" rel="noopener noreferrer" className="st-text-link">
                    <span aria-hidden="true">{t.openPage}</span>
                    <span className="sr-only">{fill(t.openPageOf, { title: repo.name })}</span>
                  </a>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Board>
  );
}
