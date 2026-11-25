import { ArrowUpRightIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { OpenSourceContent } from '../../open-source/schema';
import { firstSentence, hasJoined, platformOf, shelfHost, titleOf } from './kit';
import { Board } from './tier2-board';

/**
 * A shelf: a head tile of the fourth ink naming where the work lives, then a row per repository on the paper, each
 * one link: the language, the name, the first sentence of what it does and an arrow. Rows grow to fill each line.
 */
export default function StudioOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  const t = ctx.strings.section;
  const where = shelfHost(content.items.map((r) => r.href));
  return (
    <Board ctx={ctx} kind="open-source">
      {/* As the reference: the shelf's name, and where the work lives at the right. The heading says the name. */}
      <p className="st-tile st-shelf-head" data-tile="4">
        {/* With the demos joined under it, the heading names both shelves, so this shelf takes its kind's name. */}
        <span aria-hidden="true">
          {hasJoined(ctx) ? ctx.strings.sections['open-source'] : titleOf(ctx, 'open-source')}
        </span>
        {where ? <bdi dir="ltr">{platformOf(where)}</bdi> : null}
      </p>
      <ul className="st-entries" role="list">
        {content.items.map((repo, i) => (
          <li key={i} data-pf-item={i} className="st-entry">
            <p className="st-label" dir="auto">
              <bdi>{repo.language}</bdi>
            </p>
            <h3 className="st-entry-title">
              <a href={repo.href} target="_blank" rel="noopener noreferrer" className="st-cover">
                <bdi>{repo.name}</bdi>
                <span className="sr-only">{t.newTab}</span>
              </a>
            </h3>
            {repo.description ? <p dir="auto">{marks(firstSentence(repo.description))}</p> : null}
            {repo.page ? (
              <a href={repo.page} target="_blank" rel="noopener noreferrer" className="st-text-link st-over">
                <span aria-hidden="true">{t.openPage}</span>
                <span className="sr-only">{fill(t.openPageOf, { title: repo.name })}</span>
              </a>
            ) : null}
            <ArrowUpRightIcon aria-hidden className="st-flip-x st-entry-arrow" />
          </li>
        ))}
      </ul>
    </Board>
  );
}
