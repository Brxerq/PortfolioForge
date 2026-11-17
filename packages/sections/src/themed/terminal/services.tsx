import type { VariantProps } from '@portfolioforge/engine';
import type { ServicesContent } from '../../services/schema';
import { marks } from '../../hero/rich';
import { Out, Output, Step } from './tier2-kit';

/** Each service on the timeline: its name, the price dim beside it, the text, then its link. */
export default function TerminalServices({ content, ctx }: VariantProps<ServicesContent>) {
  const t = ctx.strings.section;
  return (
    <Output ctx={ctx}>
      <ol className="term-out term-log">
        {content.items.map((service, index) => (
          <Step
            key={index}
            index={index}
            title={<bdi>{marks(service.title)}</bdi>}
            when={service.price ? <bdi>{service.price}</bdi> : undefined}
          >
            <p className="term-step-text" dir="auto">
              {marks(service.description)}
            </p>
            {service.link ? (
              <p className="term-proj-link">
                <Out href={service.link} label={<bdi>{marks(service.title)}</bdi>} newTab={t.newTab} />
              </p>
            ) : null}
          </Step>
        ))}
      </ol>
    </Output>
  );
}
