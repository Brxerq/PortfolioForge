import type { VariantProps } from '@portfolioforge/engine';
import type { StatsContent } from '../../stats/schema';
import { PaperHeading, PaperPanel } from './kit';

/** By the numbers: large old-style figures, a small-caps label under each, hairlines between. Print does not count. */
export default function Figures({ content, ctx }: VariantProps<StatsContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} title="In numbers" />
      <dl className="pp-figures">
        {content.items.map((stat, index) => (
          // The label comes first for a screen reader and sits under the figure on screen.
          <div key={index} data-pf-item={index}>
            <dt className="pp-label">{stat.label}</dt>
            <dd className="pp-figure">
              <bdi dir="ltr">
                {stat.number}
                {stat.suffix}
              </bdi>
            </dd>
          </div>
        ))}
      </dl>
    </PaperPanel>
  );
}
