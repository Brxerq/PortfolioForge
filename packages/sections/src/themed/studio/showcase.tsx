import { ArrowUpRightIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import type { Words } from '@portfolioforge/themes/words/studio';
import { marks } from '../../hero/rich';
import type { ShowcaseContent } from '../../showcase/schema';
import { ShowcaseList } from './showcase-view';
import { Board, Sticker } from './tier2-board';

/** The demos as a list of large names: the kind and the line about it under each, the tags after. */
export default function StudioShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const words = ctx.words as Words;
  const kinds = { model: words.showcaseModel, app: words.showcaseApp };
  return (
    <Board ctx={ctx} kind="showcase">
      <ShowcaseList
        items={content.items.map((demo, i) => (
          <li key={i} data-pf-item={i} className="st-work">
            <h3 className="st-row-title">
              <a href={demo.href} target="_blank" rel="noopener noreferrer">
                <bdi>
                  {plain(demo.name).split(' ').slice(0, -1).join(' ')}{' '}
                  {/* The last word and the arrow never part at a line end. */}
                  <span className="whitespace-nowrap">
                    {plain(demo.name).split(' ').at(-1)}
                    <ArrowUpRightIcon aria-hidden className="st-flip-x st-arrow" />
                  </span>
                </bdi>
                <span className="sr-only">{ctx.strings.section.newTab}</span>
              </a>
            </h3>
            <p className="st-meta" dir="auto">
              {kinds[demo.kind]}
              {/* A meta that only repeats the kind ("Model") is said once. */}
              {demo.meta
                ?.split(' · ')
                .filter((part) => part.toLowerCase() !== kinds[demo.kind].toLowerCase())
                .map((part) => ` · ${part}`)}
            </p>
            {demo.description ? <p dir="auto">{marks(demo.description)}</p> : null}
            {demo.tags.length ? (
              <ul className="st-tags">
                {demo.tags.map((tag, j) => (
                  <li key={j}>
                    <Sticker>
                      <bdi>{tag}</bdi>
                    </Sticker>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      />
    </Board>
  );
}
