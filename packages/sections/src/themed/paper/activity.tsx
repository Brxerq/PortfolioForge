import type { VariantProps } from '@portfolioforge/engine';
import { makeActivity, type Day } from '../../activity/data';
import type { ActivityContent } from '../../activity/schema';
import { fill } from '../../fill';
import { PaperPanel } from './kit';
import { kindName, outside } from './tier2-kit';

// Calendar dates, so UTC on both sides: no time zone can move one to the day before.
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** The days grouped by calendar month, oldest first. A year of days can touch 13 months. */
function byMonth(days: Day[]) {
  const months = new Map<string, Day[]>();
  for (const day of days) {
    const key = day.date.slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), day]);
  }
  return [...months.entries()];
}

/** An almanac: one small calendar per month, each day a dot in the heat ink of its count. */
export default function PaperActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const t = ctx.strings.section;
  const label = ctx.title ?? kindName(ctx, 'activity');
  const month = new Intl.DateTimeFormat(ctx.language, { month: 'short', timeZone: 'UTC' });
  const monthYear = new Intl.DateTimeFormat(ctx.language, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const date = new Intl.DateTimeFormat(ctx.language, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
  const days = makeActivity(content.seed, content.end);
  const first = days[0]!;
  const last = days[days.length - 1]!;
  const total = days.reduce((sum, d) => sum + d.count, 0);
  return (
    <PaperPanel className="p2-almanac">
      <h2 id={ctx.headingId} className="sr-only">
        {label}
      </h2>
      <figure>
        <div className="p2-months" role="img" aria-label={fill(t.graph, { label })}>
          {byMonth(days).map(([key, inMonth], i) => {
            const start = utc(`${key}-01`);
            // Monday first: the weekday of the month's first drawn day sets the empty cells before it.
            const lead = (utc(inMonth[0]!.date).getUTCDay() + 6) % 7;
            return (
              <div key={key} className="p2-month" aria-hidden>
                <p className="pp-label">{(i === 0 || start.getUTCMonth() === 0 ? monthYear : month).format(start)}</p>
                <span className="p2-dots" style={{ ['--lead' as string]: lead }}>
                  {inMonth.map((d) => (
                    <span key={d.date} data-level={d.level} />
                  ))}
                </span>
              </div>
            );
          })}
        </div>
        <figcaption className="pp-label p2-caption">
          {fill(t.contributionsTotal, {
            count: new Intl.NumberFormat(ctx.language).format(total),
            from: date.format(utc(first.date)),
            to: date.format(utc(last.date))
          })}
          {content.source ? (
            <>
              {' '}
              {t.source}{' '}
              {content.source.href ? (
                <a href={content.source.href} {...outside(content.source.href)}>
                  {content.source.label}
                </a>
              ) : (
                content.source.label
              )}
            </>
          ) : null}
        </figcaption>
      </figure>
    </PaperPanel>
  );
}
