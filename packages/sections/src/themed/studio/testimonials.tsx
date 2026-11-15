import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import type { TestimonialsContent } from '../../testimonials/schema';
import { Board, Sticker, tones } from './tier2-board';

/** Speech-bubble tiles of mixed sizes in the tile colours; who said it is a sticker under the bubble's tail. */
export default function StudioTestimonials({ content, ctx, tokens }: VariantProps<TestimonialsContent>) {
  const tone = tones(tokens);
  const words = ctx.words as Words;
  return (
    <Board ctx={ctx} kind="testimonials" count={content.items.length}>
      <ul className="sb-items" role="list">
        {content.items.map((item, i) => (
          <li key={i} data-pf-item={i} className="sb-cell" data-size={item.quote.length > 180 ? 'w' : 'm'}>
            <figure className="sb-quote">
              <blockquote className="sb-bubble" data-tone={tone(i)}>
                <p dir="auto">{item.quote}</p>
              </blockquote>
              <figcaption>
                <Sticker>
                  <bdi>{item.name}</bdi>
                  {item.company ? (
                    <>
                      <span className="sr-only">{words.comma}</span>
                      <bdi className="sb-quote-co">{item.company}</bdi>
                    </>
                  ) : null}
                </Sticker>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Board>
  );
}
