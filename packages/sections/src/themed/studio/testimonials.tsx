import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { TestimonialsContent } from '../../testimonials/schema';
import { countOf, startsRtl, unitsOf } from './kit';
import { Board } from './tier2-board';

/**
 * Each quote whole on a paper tile: a quote mark on a square of the tile's ink, the words, then a rule and who said
 * it. Tiles in a row share one height, so the names line up; the inks go in turn from the third, skipping the ink.
 */
export default function StudioTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  return (
    <Board ctx={ctx} kind="testimonials" count={countOf(content.items.length, unitsOf(ctx, 'Client'))}>
      <ul className="st-quotes" role="list">
        {content.items.map((item, i) => (
          <li key={i} data-pf-item={i}>
            <figure className="st-tile st-quote" data-hue={String(((i + 2) % 5) + 1)}>
              <blockquote>
                <p dir="auto" data-rtl-text={startsRtl(item.quote) || undefined}>
                  {marks(item.quote)}
                </p>
              </blockquote>
              <figcaption>
                <bdi className="st-quote-name">{item.name}</bdi>
                {item.company ? <bdi className="st-quote-co">{item.company}</bdi> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Board>
  );
}
