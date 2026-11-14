import type { VariantProps } from '@portfolioforge/engine';
import type { TestimonialsContent } from '../../testimonials/schema';
import { PaperHeading, PaperPanel } from './kit';

/** Pull quotes between hairline rules, one per row; the opening mark hangs in the margin. */
export default function PaperTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="testimonials" />
      <ul className="p2-quotes">
        {content.items.map((t, i) => (
          <li key={i} data-pf-item={i}>
            <figure className="p2-quote">
              <blockquote>
                <p>{t.quote}</p>
              </blockquote>
              <figcaption>
                <span className="pp-caps p2-name">{t.name}</span>
                {t.company ? <span className="pp-label"> {t.company}</span> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </PaperPanel>
  );
}
