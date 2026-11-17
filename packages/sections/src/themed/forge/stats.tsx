import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import { countAt } from '../../stats/count';
import { CountUp } from '../../stats/count-up';
import type { StatsContent } from '../../stats/schema';
import { Heading } from './parts';

/**
 * The numbers in the sign's pixel face, a row across the full column (two by two on a phone), each label under it.
 * They count up only with lively motion; the final number is in the page from the start.
 */
export default function ForgeStats({ content, tokens, ctx }: VariantProps<StatsContent>) {
  return (
    <div className="forge-scene forge-stats" data-slot="panel" data-wide="">
      <Heading ctx={ctx} />
      <dl className="forge-numerals">
        {content.items.map((stat, index) => (
          // The label comes first for a screen reader and sits under the number on screen.
          <div key={index} data-pf-item={index}>
            <dt className="forge-label" dir="auto">
              {marks(stat.label)}
            </dt>
            <dd className="forge-num">
              {tokens.motion === 'lively' ? (
                <bdi dir="ltr">
                  <CountUp value={stat.number} suffix={stat.suffix} />
                </bdi>
              ) : (
                // The number and its sign read left to right in any page: "40+", not "+40".
                <bdi dir="ltr">{`${countAt(stat.number, 1)}${stat.suffix ?? ''}`}</bdi>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
