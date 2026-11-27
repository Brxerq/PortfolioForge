import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { TestimonialsContent } from '../../testimonials/schema';
import { PaperHeading, PaperPanel } from './kit';

type Item = TestimonialsContent['items'][number];

/** A quote under a hanging quote mark, then who said it: the name in bold sans, the company after it. */
function Quote({ item }: { item: Item }) {
  return (
    <figure className="pp-quote">
      <blockquote>
        <p dir="auto">{marks(item.quote)}</p>
      </blockquote>
      <figcaption className="pp-label">
        <b>
          <bdi>{item.name}</bdi>
        </b>
        {item.company ? (
          <>
            {', '}
            <bdi>{item.company}</bdi>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}

/** Letters of praise: the first one large, closed by a double rule; the rest in two ruled columns. */
export default function PaperTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  const [lead, ...rest] = content.items;
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="testimonials" />
      {lead ? (
        <div data-pf-item={0} className="pp-lead pp-quote-lead">
          <Quote item={lead} />
        </div>
      ) : null}
      {rest.length ? (
        <ul className="pp-ruled pp-quotes">
          {rest.map((item, i) => (
            <li key={i + 1} data-pf-item={i + 1}>
              <Quote item={item} />
            </li>
          ))}
        </ul>
      ) : null}
    </PaperPanel>
  );
}
