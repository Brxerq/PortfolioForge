import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { OpenSourceContent } from '../../open-source/schema';
import { firstSentence, hasJoined, host, PaperHeading, PaperPanel, RunIn } from './kit';
import { NewTab, outside } from './tier2-kit';

/** Classifieds: narrow newspaper columns; the name in capitals, the language in italic, the first sentence, a link out. */
export default function PaperOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="open-source" />
      {/* With the demos joined under it, each list has its own head, as the reference. */}
      {hasJoined(ctx) ? <h3 className="pp-listhead">{ctx.strings.sections['open-source']}</h3> : null}
      <ul className="pp-ads">
        {content.items.map((repo, i) => {
          const out = repo.page || repo.href;
          return (
            <li key={i} data-pf-item={i} className="pp-ad">
              <h3 className="pp-ad-name">
                <bdi>{repo.name}</bdi>
              </h3>
              <RunIn items={[repo.language]} className="pp-ad-meta" />
              {repo.description ? <p dir="auto">{marks(firstSentence(repo.description))}</p> : null}
              <a href={out} className="pp-more" {...outside(out)}>
                <span className="sr-only">{repo.name}: </span>
                <bdi dir="ltr">{host(out)}</bdi>
                <NewTab href={out} ctx={ctx} />
                <span className="pp-arrow" aria-hidden>
                  →
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </PaperPanel>
  );
}
