import type { CSSProperties } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { CountUp } from '../../stats/count-up';
import type { StatsContent } from '../../stats/schema';
import { Board, HeadTile, tones, type Size, titleOf } from './kit';

/** Tile size by the number's rank: the largest gets a wide tile, the next two medium ones, the rest small. */
export function sizes(numbers: number[]): Size[] {
  const rank = numbers.map((_, i) => i).sort((a, b) => numbers[b]! - numbers[a]! || a - b);
  return numbers.map((_, i) => {
    const r = rank.indexOf(i);
    return r === 0 ? 'w' : r < 3 ? 'm' : 's';
  });
}

/** A mixed block of colour tiles, one per stat, the number huge with its label under it. */
export default function StudioStats({ content, tokens, ctx }: VariantProps<StatsContent>) {
  const tone = tones(tokens);
  const size = sizes(content.items.map((s) => s.number));
  return (
    <Board>
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'stats') }} />
      {content.items.map((stat, index) => (
        // The label comes first for a screen reader and sits under the number on screen.
        <dl key={index} data-pf-item={index} data-tile={size[index]} data-tone={tone(index)} className="st-stat">
          <dt className="st-small">{stat.label}</dt>
          <dd
            className="st-big"
            style={{ '--st-chars': String(stat.number).length + (stat.suffix ?? '').length } as CSSProperties}
          >
            <CountUp value={stat.number} suffix={stat.suffix} />
          </dd>
        </dl>
      ))}
    </Board>
  );
}
