import type { CSSProperties } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { activityDays } from '../../activity/data';
import type { ActivityContent } from '../../activity/schema';
import { fill } from '../../fill';
import { Board, away, titleOf } from './tier2-board';

/** A bar's height from 0 to 1: the quietest month keeps a floor, twelve equal months are full, no activity is empty. */
export const barHeight = (n: number, low: number, high: number) =>
  n <= 0 ? 0 : high === low ? 1 : 0.15 + (0.85 * (n - low)) / (high - low);

/**
 * The year as twelve bars, one a month, each as tall as that month's activity, the month's name under it. No numbers:
 * the graph is drawn from a seed, so a count would be an invented fact.
 */
export default function StudioActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const t = ctx.strings.section;
  const months = new Map<string, number>();
  for (const d of activityDays(content))
    months.set(d.date.slice(0, 7), (months.get(d.date.slice(0, 7)) ?? 0) + d.level);
  // The last 12 months; the first one is only a few days of the year.
  const bars = [...months].slice(-12);
  // The quietest month to the busiest, stretched over the whole scale: months are close in total, so a scale from 0
  // drew twelve blocks of one shade.
  const low = Math.min(...bars.map(([, n]) => n));
  const high = Math.max(...bars.map(([, n]) => n));
  const name = (month: string) =>
    new Intl.DateTimeFormat(ctx.language, { month: 'short', timeZone: 'UTC' }).format(
      new Date(`${month}-01T00:00:00Z`)
    );
  return (
    <Board ctx={ctx} kind="activity">
      <figure className="st-bars-figure">
        {/* Oldest first, left to right in every language: the months are a timeline. One picture, so no list. */}
        <div className="st-bars" dir="ltr" role="img" aria-label={fill(t.graph, { label: titleOf(ctx, 'activity') })}>
          {bars.map(([month, n]) => (
            <span key={month} className="st-month" style={{ '--st-h': barHeight(n, low, high) } as CSSProperties}>
              <span className="st-bar-fill" />
              <span className="st-bar-name">{name(month)}</span>
            </span>
          ))}
        </div>
        {content.source ? (
          <figcaption className="st-meta">
            {t.source}{' '}
            {content.source.href ? (
              <a href={content.source.href} {...away(content.source.href)}>
                <bdi>{content.source.label}</bdi>
                {isHttps(content.source.href) ? <span className="sr-only">{t.newTab}</span> : null}
              </a>
            ) : (
              <bdi>{content.source.label}</bdi>
            )}
          </figcaption>
        ) : null}
      </figure>
    </Board>
  );
}
