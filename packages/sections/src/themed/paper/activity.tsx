import type { CSSProperties } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { makeActivity } from '../../activity/data';
import type { ActivityContent } from '../../activity/schema';
import { fill } from '../../fill';
import { PaperHeading, PaperPanel } from './kit';
import { outside } from './tier2-kit';

// Calendar dates, so UTC on both sides: no time zone can move one to the day before.
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** The year in one sentence, then one bar per month with its count written under it: readable at a glance. */
export default function PaperActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const t = ctx.strings.section;
  const number = new Intl.NumberFormat(ctx.language);
  const month = new Intl.DateTimeFormat(ctx.language, { month: 'short', timeZone: 'UTC' });
  const date = new Intl.DateTimeFormat(ctx.language, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
  const days = makeActivity(content.seed, content.end);
  const months = new Map<string, number>();
  for (const day of days) months.set(day.date.slice(0, 7), (months.get(day.date.slice(0, 7)) ?? 0) + day.count);
  const most = Math.max(1, ...months.values());
  const total = days.reduce((sum, d) => sum + d.count, 0);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="activity" />
      <p dir="auto" className="pp-standfirst p2-total">
        {fill(t.contributionsTotal, {
          count: number.format(total),
          from: date.format(utc(days[0]!.date)),
          to: date.format(utc(days[days.length - 1]!.date))
        })}
      </p>
      <ol className="p2-months">
        {[...months].map(([key, count]) => (
          <li key={key} className="p2-month" style={{ '--p2-share': count / most } as CSSProperties}>
            <span className="p2-bar" aria-hidden />
            <span className="pp-label">{month.format(utc(`${key}-01`))}</span>
            <span className="pp-num">{number.format(count)}</span>
          </li>
        ))}
      </ol>
      {content.source ? (
        <p className="pp-label p2-caption">
          {t.source}{' '}
          {content.source.href ? (
            <a href={content.source.href} {...outside(content.source.href)}>
              {content.source.label}
            </a>
          ) : (
            content.source.label
          )}
        </p>
      ) : null}
    </PaperPanel>
  );
}
