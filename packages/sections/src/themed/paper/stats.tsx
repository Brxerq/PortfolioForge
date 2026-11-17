import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { StatsContent } from '../../stats/schema';
import { PaperHeading, PaperPanel } from './kit';

/** A newspaper fact box: the figures large in one box in the text column, a plain label under each. */
export default function Figures({ content, ctx }: VariantProps<StatsContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="stats" />
      <dl className="pp-figures pp-factbox">
        {content.items.map((stat, index) => (
          // The label comes first for a screen reader and sits under the figure on screen.
          <div key={index} data-pf-item={index}>
            <dt className="pp-label">{marks(stat.label)}</dt>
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
