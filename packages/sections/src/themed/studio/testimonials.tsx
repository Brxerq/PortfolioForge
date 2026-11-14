import type { VariantProps } from '@portfolioforge/engine';
import type { TestimonialsContent } from '../../testimonials/schema';
import { Board, Sticker, tones } from './tier2-board';

/** Speech-bubble tiles of mixed sizes in the tile colours; who said it is a sticker under the bubble's tail. */
export default function StudioTestimonials({ content, ctx, tokens }: VariantProps<TestimonialsContent>) {
  const tone = tones(tokens);
  return (
    <Board ctx={ctx} kind="testimonials" count={content.items.length}>
      <ul className="sb-items">
        {content.items.map((item, i) => (
          <li key={i} data-pf-item={i} className="sb-cell" data-size={item.quote.length > 180 ? 'w' : 'm'}>
            <figure className="sb-quote">
              <blockquote data-tile="" className="sb-bubble" data-tone={tone(i)}>
                <p>{item.quote}</p>
              </blockquote>
              <figcaption>
                <Sticker>
                  {item.name}
                  {item.company ? (
                    <>
                      <span className="sr-only">, </span>
                      <span className="sb-quote-co">{item.company}</span>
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
