import type { VariantProps } from '@portfolioforge/engine';
import type { ServicesContent } from '../../services/schema';
import { PaperHeading, PaperPanel, paperWords } from './kit';
import { Arrow, kindName, NewTab, outside } from './tier2-kit';

/** A price list: title in small caps, a dotted leader, the price on the end side; the description under it. */
export default function PaperServices({ content, ctx }: VariantProps<ServicesContent>) {
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} title={kindName(ctx, 'services')} />
      <ul className="p2-rates">
        {content.items.map((s, i) => (
          <li key={i} data-pf-item={i} className="p2-rate">
            <div className="pp-leader">
              <h3 className="pp-caps p2-rate-title">{s.title}</h3>
              <span className="pp-dots" aria-hidden />
              {s.price ? (
                <p className="p2-figures p2-price">
                  <span className="sr-only">{ctx.strings.section.price}</span>
                  {s.price}
                </p>
              ) : null}
            </div>
            <p>{s.description}</p>
            {s.link ? (
              <p className="pp-label">
                <a href={s.link} {...outside(s.link)}>
                  {w.servicesEnquire}
                  <span className="sr-only">: {s.title}</span>
                  <NewTab href={s.link} ctx={ctx} />
                </a>
                <Arrow />
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </PaperPanel>
  );
}
