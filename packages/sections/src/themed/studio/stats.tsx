import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import { CountUp } from '../../stats/count-up';
import type { StatsContent } from '../../stats/schema';
import { Board, HeadTile, titleOf } from './kit';

/** The figures set very large in one row across the field, each with its words under it. */
export default function StudioStats({ content, ctx }: VariantProps<StatsContent>) {
  return (
    <Board>
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'stats') }} />
      <div className="st-figures">
        {content.items.map((stat, index) => (
          // The label comes first for a screen reader and sits under the number on screen.
          <dl key={index} data-pf-item={index} className="st-figure">
            <dt dir="auto">{marks(stat.label)}</dt>
            <dd>
              <CountUp value={stat.number} suffix={stat.suffix} />
            </dd>
          </dl>
        ))}
      </div>
    </Board>
  );
}
