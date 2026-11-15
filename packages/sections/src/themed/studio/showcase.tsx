import { ArrowUpRightIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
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
                <bdi>{demo.name}</bdi>
                <ArrowUpRightIcon aria-hidden className="st-flip-x st-arrow" />
                <span className="sr-only">{ctx.strings.section.newTab}</span>
              </a>
            </h3>
            <p className="st-meta" dir="auto">
              {kinds[demo.kind]}
              {demo.meta ? ` · ${demo.meta}` : null}
            </p>
            {demo.description ? <p dir="auto">{demo.description}</p> : null}
            {demo.tags.length ? (
              <ul className="st-tags">
                {demo.tags.map((tag) => (
                  <li key={tag}>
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
