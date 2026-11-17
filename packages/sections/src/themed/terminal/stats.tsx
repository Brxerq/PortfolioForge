import type { VariantProps } from '@portfolioforge/engine';
import { CountUp } from '../../stats/count-up';
import type { StatsContent } from '../../stats/schema';
import { marks } from '../../hero/rich';
import { Head, Screen } from './kit';

/** One plain row per number: the number large in the text colour, its label dim beside it. */
export default function TerminalStats({ content, ctx }: VariantProps<StatsContent>) {
  return (
    <Screen>
      <Head ctx={ctx} />
      <dl data-slot="panel" className="term-out term-nums term-block">
        {content.items.map((stat, index) => (
          <div key={index} data-pf-item={index} className="term-num-row">
            <dt className="term-dim">
              <bdi>{marks(stat.label)}</bdi>
            </dt>
            <dd className="term-num">
              <bdi dir="ltr">
                <CountUp value={stat.number} suffix={stat.suffix} />
              </bdi>
            </dd>
          </div>
        ))}
      </dl>
    </Screen>
  );
}
