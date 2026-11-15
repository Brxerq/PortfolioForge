import type { VariantProps } from '@portfolioforge/engine';
import { makeActivity } from '../../activity/data';
import type { ActivityContent } from '../../activity/schema';
import { fill } from '../../fill';
import { Board, Sticker, away, titleOf } from './tier2-board';

/**
 * One full-width tile of chunky heat cells, a week per column, the source as a sticker in its corner. No total: the
 * graph is drawn from a seed, so a count would be an invented fact.
 */
export default function StudioActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const days = makeActivity(content.seed, content.end);
  const t = ctx.strings.section;
  // The first column starts on the first day's weekday (Sunday is row 1).
  const offset = days[0] ? new Date(`${days[0].date}T00:00:00Z`).getUTCDay() : 0;
  return (
    <Board ctx={ctx} kind="activity">
      <figure data-tile="f" className="sb-heat-tile">
        {/* Left to right also in a right-to-left page: the weeks are a timeline, oldest first, as in Classic. */}
        <div
          className="sb-heat-scroll"
          dir="ltr"
          tabIndex={0}
          role="region"
          aria-label={fill(t.graph, { label: titleOf(ctx, 'activity') })}
        >
          <div className="sb-heat" aria-hidden>
            {days.map((d, i) => (
              <span
                key={d.date}
                data-level={d.level}
                style={i === 0 && offset ? { gridRowStart: offset + 1 } : undefined}
              />
            ))}
          </div>
        </div>
        <figcaption className="sb-heat-foot">
          {content.source ? (
            <Sticker className="sb-heat-source">
              {t.source}{' '}
              {content.source.href ? (
                <a href={content.source.href} {...away(content.source.href)}>
                  <bdi>{content.source.label}</bdi>
                  {content.source.href.startsWith('https://') ? <span className="sr-only">{t.newTab}</span> : null}
                </a>
              ) : (
                <bdi>{content.source.label}</bdi>
              )}
            </Sticker>
          ) : null}
          <span className="sb-heat-legend" aria-hidden>
            {t.less}
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} data-level={l} />
            ))}
            {t.more}
          </span>
        </figcaption>
      </figure>
    </Board>
  );
}
