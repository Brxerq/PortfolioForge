import type { VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import type { Words } from '@portfolioforge/themes/words/studio';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ServicesContent } from '../../services/schema';
import { Board, away } from './tier2-board';

/** A price list: each service large with what it is beside it, the price at the end of its row, then its link. */
export default function StudioServices({ content, ctx }: VariantProps<ServicesContent>) {
  const t = ctx.strings.section;
  const words = ctx.words as Words;
  return (
    <Board ctx={ctx} kind="services">
      <ul className="st-rows" role="list">
        {content.items.map((service, i) => (
          <li key={i} data-pf-item={i} className="st-row st-service">
            <h3 className="st-row-lead st-row-title">
              <bdi>{marks(service.title)}</bdi>
            </h3>
            <div className="st-row-body">
              <p dir="auto">{marks(service.description)}</p>
              {service.link ? (
                <a href={service.link} className="st-text-link" {...away(service.link)}>
                  <span aria-hidden="true">{words.servicesDetails}</span>
                  <span className="sr-only">
                    {fill(words.labelled, { label: words.servicesDetails, text: plain(service.title) })}
                    {service.link.startsWith('https://') ? t.newTab : null}
                  </span>
                </a>
              ) : null}
            </div>
            {service.price ? (
              <p className="st-price">
                <span className="sr-only">{t.price}</span>
                <bdi>{service.price}</bdi>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </Board>
  );
}
