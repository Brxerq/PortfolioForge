import type { VariantProps } from '@portfolioforge/engine';
import type { ServicesContent } from '../../services/schema';
import { external, Key, Output, wordsOf } from './tier2-kit';

/** `man services`: a man page. NAME, then DESCRIPTION with each service as a definition: price, then SEE ALSO. */
export default function TerminalServices({ content, ctx }: VariantProps<ServicesContent>) {
  const t = ctx.strings.section;
  const w = wordsOf(ctx);
  const title = ctx.title ?? ctx.strings.sections.services ?? '';
  return (
    <Output ctx={ctx} command="man services">
      <div aria-hidden>
        <p className="term2-man-h">
          <Key>{w.t2Name}</Key>
        </p>
        <p className="term2-man-body">
          <bdi dir="ltr">services</bdi> — <bdi>{title}</bdi>
        </p>
      </div>
      <div className="term2-list-tight">
        <p className="term2-man-h" aria-hidden>
          <Key>{w.t2Description}</Key>
        </p>
        <ul className="term2-list">
          {content.items.map((service, index) => (
            <li key={index} data-pf-item={index} data-slot="panel" className="term-block term2-man-entry">
              <h3 className="term2-name">
                <bdi>{service.title}</bdi>
              </h3>
              <p className="term2-man-body" dir="auto">
                {service.description}
              </p>
              {service.price ? (
                <p className="term2-man-body">
                  <Key>{w.t2Price}</Key> {service.price}
                </p>
              ) : null}
              {service.link ? (
                <p className="term2-man-body">
                  <Key>{w.t2SeeAlso}</Key>{' '}
                  <a href={service.link} {...external(service.link)}>
                    <bdi>{service.title}</bdi>
                    <span aria-hidden>(7)</span>
                    {service.link.startsWith('https://') ? <span className="sr-only">{t.newTab}</span> : null}
                  </a>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </Output>
  );
}
