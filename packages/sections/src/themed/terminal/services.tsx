import type { VariantProps } from '@portfolioforge/engine';
import type { ServicesContent } from '../../services/schema';
import { external, Key, Output } from './tier2-kit';

/** `man services`: a man page. NAME, then DESCRIPTION with each service as a definition: price, then SEE ALSO. */
export default function TerminalServices({ content, ctx }: VariantProps<ServicesContent>) {
  const t = ctx.strings.section;
  const title = ctx.title ?? ctx.strings.sections.services ?? 'Services';
  return (
    <Output ctx={ctx} kind="services" command="man services">
      <div aria-hidden>
        <p className="term2-man-h">
          <Key>NAME</Key>
        </p>
        <p className="term2-man-body">
          <bdi dir="ltr">services</bdi> — {title}
        </p>
      </div>
      <div className="term2-list-tight">
        <p className="term2-man-h" aria-hidden>
          <Key>DESCRIPTION</Key>
        </p>
        <ul className="term2-list">
          {content.items.map((service, index) => (
            <li key={index} data-pf-item={index} className="term-block term2-man-entry">
              <h3 className="term2-name">{service.title}</h3>
              <p className="term2-man-body">{service.description}</p>
              {service.price ? (
                <p className="term2-man-body">
                  <Key hidden>PRICE:</Key> <span className="sr-only">{t.price}</span>
                  {service.price}
                </p>
              ) : null}
              {service.link ? (
                <p className="term2-man-body">
                  <Key hidden>SEE ALSO:</Key>{' '}
                  <a href={service.link} {...external(service.link)}>
                    {service.title}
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
