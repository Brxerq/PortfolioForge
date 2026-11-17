import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import { marks } from '../../hero/rich';
import type { TestimonialsContent } from '../../testimonials/schema';
import { startsRtl } from './kit';
import { Board } from './tier2-board';

/** Each quote set large, who said it under it; two to a row on a wide screen. */
export default function StudioTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  const words = ctx.words as Words;
  return (
    <Board ctx={ctx} kind="testimonials">
      <ul className="st-quotes" role="list">
        {content.items.map((item, i) => (
          <li key={i} data-pf-item={i}>
            <figure className="st-quote">
              <blockquote>
                <p dir="auto" data-rtl-text={startsRtl(item.quote) || undefined}>
                  {marks(item.quote)}
                </p>
              </blockquote>
              <figcaption className="st-meta">
                <bdi className="font-bold">{item.name}</bdi>
                {item.company ? (
                  <>
                    <span className="sr-only">{words.comma}</span>
                    <span aria-hidden> · </span>
                    <bdi>{item.company}</bdi>
                  </>
                ) : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Board>
  );
}
