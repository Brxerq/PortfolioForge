import { ArrowUpRightIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { OpenSourceContent } from '../../open-source/schema';
import { Board, Sticker, tones } from './tier2-board';

/** "owner/name" from a repository link. A link that is not a web address shows as it is. */
const repoPath = (href: string) => (URL.canParse(href) ? new URL(href).pathname.replace(/^\/|\/$/g, '') : '') || href;

/** A grid of small link tiles: the whole tile opens the repository; a web page gets its own round button. */
export default function StudioOpenSource({ content, ctx, tokens }: VariantProps<OpenSourceContent>) {
  const t = ctx.strings.section;
  const tone = tones(tokens);
  return (
    <Board ctx={ctx} kind="open-source" count={content.items.length}>
      <ul className="sb-items" role="list">
        {content.items.map((repo, i) => (
          <li key={i} data-pf-item={i} data-tile="s" className="sb-repo" data-tone={i % 2 ? undefined : tone(i / 2)}>
            <h3 className="st-title">
              <a href={repo.href} className="st-cover-link" target="_blank" rel="noopener noreferrer">
                <bdi>{repo.name}</bdi>
                <span className="sr-only">{t.newTab}</span>
              </a>
            </h3>
            <p className="sb-meta" dir="ltr">
              {repoPath(repo.href)}
            </p>
            {repo.description ? (
              <p className="sb-clamp" dir="auto">
                {repo.description}
              </p>
            ) : null}
            <div className="sb-row">
              <Sticker>
                <bdi>{repo.language}</bdi>
              </Sticker>
              {repo.page ? (
                <a
                  href={repo.page}
                  className="pf-btn sb-round"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={fill(t.openPageOf, { title: repo.name })}
                >
                  <ArrowUpRightIcon aria-hidden className="sb-flip" />
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Board>
  );
}
