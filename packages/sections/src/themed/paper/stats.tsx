import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { StatsContent } from '../../stats/schema';
import { PaperHeading, PaperPanel } from './kit';

/** By the numbers: the figures large in a row that wraps, a hairline and the label under each. A 0 is left out. */
export default function Figures({ content, ctx }: VariantProps<StatsContent>) {
  const number = new Intl.NumberFormat(ctx.language);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="stats" />
      <dl className="pp-figures pp-numbers">
        {content.items.map((stat, index) =>
          stat.number > 0 ? (
            // The label comes first for a screen reader and sits under the figure on screen.
            <div key={index} data-pf-item={index}>
              <dt className="pp-label">{marks(stat.label)}</dt>
              <dd className="pp-figure">
                <bdi dir="ltr">
                  {number.format(stat.number)}
                  {stat.suffix}
                </bdi>
              </dd>
            </div>
          ) : null
        )}
      </dl>
    </PaperPanel>
  );
}
