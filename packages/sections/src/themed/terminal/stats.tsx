import type { VariantProps } from '@portfolioforge/engine';
import { CountUp } from '../../stats/count-up';
import type { StatsContent } from '../../stats/schema';
import { Head, Screen } from './kit';
import { barCells } from './text';

const CELLS = 10;

/**
 * `$ top -b -n1`: one row per number: its label, the number right-aligned, and a bar of
 * block glyphs, its length the number's share of the largest (by logarithm when they differ over 100 times).
 */
export default function TerminalStats({ content, ctx }: VariantProps<StatsContent>) {
  const values = content.items.map((s) => s.number);
  return (
    <Screen>
      <Head ctx={ctx} cmd="top" args="-b -n1" />
      <dl data-slot="panel" className="term-out term-top term-block">
        {content.items.map((stat, index) => {
          const on = barCells(stat.number, values, CELLS);
          return (
            <div key={index} data-pf-item={index} className="term-top-row">
              <dt>
                <bdi>{stat.label}</bdi>
              </dt>
              <dd className="term-top-num">
                <bdi dir="ltr">
                  <CountUp value={stat.number} suffix={stat.suffix} />
                </bdi>
              </dd>
              <dd className="term-top-bar" aria-hidden>
                <bdi dir="ltr">
                  [<span className="term-key">{'█'.repeat(on)}</span>
                  <span className="term-dim">{'░'.repeat(CELLS - on)}</span>]
                </bdi>
              </dd>
            </div>
          );
        })}
      </dl>
    </Screen>
  );
}
