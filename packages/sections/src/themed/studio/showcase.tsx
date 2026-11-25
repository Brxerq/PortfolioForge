import { ArrowUpRightIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import { marks } from '../../hero/rich';
import type { ShowcaseContent } from '../../showcase/schema';
import { Board as KitBoard, firstSentence, isJoined, platformOf, shelfHost, titleOf } from './kit';
import { ShowcaseList } from './showcase-view';
import { Board } from './tier2-board';

/**
 * A shelf: a head tile of the fifth ink naming where the demos live, then a row per demo on the paper, each one link:
 * the kind and its line, the name, the first sentence of what it does and an arrow; the tags as a plain line.
 */
export default function StudioShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const words = ctx.words as Words;
  const kinds = { model: words.showcaseModel, app: words.showcaseApp };
  const where = shelfHost(content.items.map((d) => d.href));
  const shelf = (
    <>
      {/* As the reference: the shelf's name, and where the work lives at the right. The heading says the name. */}
      <p className="st-tile st-shelf-head" data-tile="5">
        <span aria-hidden="true">{titleOf(ctx, 'showcase')}</span>
        {where ? <bdi dir="ltr">{platformOf(where)}</bdi> : null}
      </p>
      <ShowcaseList
        items={content.items.map((demo, i) => (
          <li key={i} data-pf-item={i} className="st-entry">
            <p className="st-label" dir="auto">
              {kinds[demo.kind]}
              {/* A meta that only repeats the kind ("Model") is said once. */}
              {demo.meta
                ?.split(' · ')
                .filter((part) => part.toLowerCase() !== kinds[demo.kind].toLowerCase())
                .map((part) => ` · ${part}`)}
            </p>
            <h3 className="st-entry-title">
              <a href={demo.href} target="_blank" rel="noopener noreferrer" className="st-cover">
                <bdi>{marks(demo.name)}</bdi>
                <span className="sr-only">{ctx.strings.section.newTab}</span>
              </a>
            </h3>
            {demo.description ? <p dir="auto">{marks(firstSentence(demo.description))}</p> : null}
            {demo.tags.length ? (
              <p className="st-plain" dir="auto">
                <bdi>{demo.tags.join(' · ')}</bdi>
              </p>
            ) : null}
            <ArrowUpRightIcon aria-hidden className="st-flip-x st-entry-arrow" />
          </li>
        ))}
      />
    </>
  );
  // Right after the open source, the shelf sits under it as the Lab's second shelf, as the reference.
  if (isJoined(ctx))
    return (
      <KitBoard className="st-joined">
        <h2 id={ctx.headingId} className="sr-only">
          {titleOf(ctx, 'showcase')}
        </h2>
        {shelf}
      </KitBoard>
    );
  return (
    <Board ctx={ctx} kind="showcase">
      {shelf}
    </Board>
  );
}
