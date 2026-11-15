import type { VariantProps } from '@portfolioforge/engine';
import { countAt } from '../../stats/count';
import { CountUp } from '../../stats/count-up';
import type { StatsContent } from '../../stats/schema';
import { Heading } from './parts';

/**
 * One row of huge pixel numerals across the stage (2 x 2 on a phone), the label small under each, a faint
 * reflection under the row. They count up only with lively motion; the final number is in the page from the start.
 */
export default function ForgeStats({ content, tokens, ctx }: VariantProps<StatsContent>) {
  const still = (n: number, suffix = '') => `${countAt(n, 1)}${suffix}`;
  // forge.css sizes every numeral by its column and the longest one, so all fit and match.
  const len = { ['--len' as string]: Math.max(2, ...content.items.map((s) => still(s.number, s.suffix).length)) };
  return (
    <div className="forge-scene forge-stats" data-slot="panel">
      <Heading ctx={ctx} />
      <div className="forge-bleed">
        <dl className="forge-numerals" style={len}>
          {content.items.map((stat, index) => (
            // The label comes first for a screen reader and sits under the number on screen.
            <div key={index} data-pf-item={index}>
              <dt className="forge-label">{stat.label}</dt>
              <dd className="forge-num">
                {tokens.motion === 'lively' ? (
                  <CountUp value={stat.number} suffix={stat.suffix} />
                ) : (
                  still(stat.number, stat.suffix)
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div className="forge-numerals forge-mirror" style={len} aria-hidden>
          {content.items.map((stat, index) => (
            <div key={index}>
              <span className="forge-num">{still(stat.number, stat.suffix)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
