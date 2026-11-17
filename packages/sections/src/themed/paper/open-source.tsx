import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { OpenSourceContent } from '../../open-source/schema';
import { PaperHeading, PaperPanel, paperWords, RunIn } from './kit';
import { Arrow, NewTab, outside } from './tier2-kit';

/** "owner/name" from a repository link. A link that is not a web address shows as it is. */
const repoPath = (href: string) => (URL.canParse(href) ? new URL(href).pathname.replace(/^\/|\/$/g, '') : '') || href;

/** Classifieds: three narrow newspaper columns; the name a run-in head, language in italic, the page as "see also". */
export default function PaperOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="open-source" opener="running" />
      <ul className="p2-classifieds">
        {content.items.map((repo, i) => (
          <li key={i} data-pf-item={i} className="p2-ad">
            <h3 className="pp-caps p2-ad-name">
              <a href={repo.href} className="pp-plain" {...outside(repo.href)}>
                {repo.name}
                <NewTab href={repo.href} ctx={ctx} />
              </a>
            </h3>
            <RunIn items={[repo.language]} className="p2-lang" />
            <p className="pp-label p2-path">
              <bdi dir="ltr">{repoPath(repo.href)}</bdi>
            </p>
            {repo.description ? <p dir="auto">{marks(repo.description)}</p> : null}
            {repo.page ? (
              <p className="pp-label">
                <a href={repo.page} {...outside(repo.page)}>
                  {w.osSeeAlso}
                  <span className="sr-only">: {repo.name}</span>
                  <NewTab href={repo.page} ctx={ctx} />
                </a>
                <Arrow />
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </PaperPanel>
  );
}
