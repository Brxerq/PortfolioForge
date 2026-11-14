import type { VariantProps } from '@portfolioforge/engine';
import type { TestimonialsContent } from '../../testimonials/schema';
import { PaperHeading } from './tier2-kit';

/** Pull quotes between hairline rules, one per row; the opening mark hangs in the margin. */
export default function PaperTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  return (
    <div data-slot="panel" className="p2 p2-quotes">
      <PaperHeading ctx={ctx} kind="testimonials" />
      <ul className="p2-quote-list">
        {content.items.map((t, i) => (
          <li key={i} data-pf-item={i} className="p2-entry">
            <figure className="p2-quote">
              <blockquote>
                <p>{t.quote}</p>
              </blockquote>
              <figcaption>
                <span className="p2-sc">{t.name}</span>
                {t.company ? <span className="p2-label"> {t.company}</span> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
