import type { VariantProps } from '@portfolioforge/engine';
import { makeActivity, type Day } from '../../activity/data';
import type { ActivityContent } from '../../activity/schema';
import { fill } from '../../fill';
import { PaperPanel, paperWords } from './kit';
import { kindName, outside } from './tier2-kit';

/** A left-to-right isolate (LRI ... PDI) round an ISO date. */
const isolate = (date: string) => String.fromCharCode(0x2066) + date + String.fromCharCode(0x2069);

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
  const names = paperWords(ctx).activityMonths.split('|');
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
          {byMonth(days).map(([key, month], i) => {
            const [year, m] = key.split('-').map(Number) as [number, number];
            // Monday first: the weekday of the month's first drawn day sets the empty cells before it.
            const lead = (new Date(`${month[0]!.date}T00:00:00Z`).getUTCDay() + 6) % 7;
            return (
              <div key={key} className="p2-month" aria-hidden>
                <p className="pp-label">
                  {names[m - 1]}
                  {i === 0 || m === 1 ? (
                    <>
                      {' '}
                      <bdi className="p2-figures">{year}</bdi>
                    </>
                  ) : null}
                </p>
                <span className="p2-dots" style={{ ['--lead' as string]: lead }}>
                  {month.map((d) => (
                    <span key={d.date} data-level={d.level} />
                  ))}
                </span>
              </div>
            );
          })}
        </div>
        <figcaption className="pp-label p2-caption">
          {fill(t.contributionsTotal, {
            count: total.toLocaleString('en-US'),
            // Isolated, so an ISO date keeps its order in a right-to-left sentence.
            from: isolate(first.date),
            to: isolate(last.date)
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
