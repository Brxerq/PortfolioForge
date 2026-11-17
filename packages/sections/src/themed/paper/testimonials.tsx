import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { TestimonialsContent } from '../../testimonials/schema';
import { PaperHeading, PaperPanel } from './kit';

/** Centred pull quotes, one to a spread, each under a large hanging quote mark. */
export default function PaperTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="testimonials" opener="centred" />
      <ul className="p2-quotes">
        {content.items.map((t, i) => (
          <li key={i} data-pf-item={i}>
            <figure className="p2-quote">
              <blockquote>
                <p dir="auto">{marks(t.quote)}</p>
              </blockquote>
              <figcaption>
                <bdi className="pp-caps p2-name">{t.name}</bdi>
                {t.company ? (
                  <>
                    {' '}
                    <bdi className="pp-label">{t.company}</bdi>
                  </>
                ) : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </PaperPanel>
  );
}
