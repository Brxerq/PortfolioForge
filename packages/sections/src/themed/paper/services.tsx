import type { VariantProps } from '@portfolioforge/engine';
import type { ServicesContent } from '../../services/schema';
import { NewTab, outside, PaperHeading, words } from './tier2-kit';

/** A price list: title in small caps, a dotted leader, the price on the end side; the description under it. */
export default function PaperServices({ content, ctx }: VariantProps<ServicesContent>) {
  const w = words(ctx);
  return (
    <div data-slot="panel" className="p2">
      <PaperHeading ctx={ctx} kind="services" />
      <ul className="p2-rates">
        {content.items.map((s, i) => (
          <li key={i} data-pf-item={i} className="p2-entry p2-rate">
            <div className="p2-leader-row">
              <h3 className="p2-sc p2-rate-title">{s.title}</h3>
              <span className="p2-leader" aria-hidden />
              {s.price ? (
                <p className="p2-rate-price">
                  <span className="sr-only">{ctx.strings.section.price}</span>
                  {s.price}
                </p>
              ) : null}
            </div>
            <p className="p2-body">{s.description}</p>
            {s.link ? (
              <a href={s.link} className="p2-label p2-more" {...outside(s.link)}>
                {w.servicesEnquire}
                <span className="sr-only">: {s.title}</span>
                <span aria-hidden className="p2-arrow">
                  {' '}
                  →
                </span>
                <NewTab href={s.link} ctx={ctx} />
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
