import type { VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { ServicesContent } from '../../services/schema';
import { PaperHeading, PaperPanel, paperWords } from './kit';
import { Arrow, NewTab, outside } from './tier2-kit';

/** A price list: the title with its price at the end of the line; the description under it. */
export default function PaperServices({ content, ctx }: VariantProps<ServicesContent>) {
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="services" />
      <ul className="p2-rates">
        {content.items.map((s, i) => (
          <li key={i} data-pf-item={i} className="p2-rate">
            <div className="p2-rate-head">
              <h3 className="pp-caps p2-rate-title">{marks(s.title)}</h3>
              {s.price ? (
                <p className="p2-figures p2-price">
                  <span className="sr-only">{ctx.strings.section.price}</span>
                  {s.price}
                </p>
              ) : null}
            </div>
            <p dir="auto">{marks(s.description)}</p>
            {s.link ? (
              <p className="pp-label">
                <a href={s.link} {...outside(s.link)}>
                  {w.servicesEnquire}
                  <span className="sr-only">: {plain(s.title)}</span>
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
