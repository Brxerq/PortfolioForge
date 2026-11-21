import { Fragment, type CSSProperties } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { activityDays } from '../../activity/data';
import type { ActivityContent } from '../../activity/schema';
import { fill } from '../../fill';
import { external, Output } from './tier2-kit';

/** One block glyph per heat level, least to most. */
const GLYPH = ['·', '░', '▒', '▓', '█'];
/** A day as YYYY-MM-DD, read as UTC so every time zone draws the same day. */
const day = (d: string) => new Date(`${d}T00:00:00Z`);

/** The year as a 53 x 7 grid of squares in a thin box, months above, the total and the source's link under it. */
export default function TerminalActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const t = ctx.strings.section;
  const date = new Intl.DateTimeFormat(ctx.language, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
  const month = new Intl.DateTimeFormat(ctx.language, { month: 'short', timeZone: 'UTC' });
  const days = activityDays(content);
  const first = days[0];
  const last = days[days.length - 1];
  if (!first || !last) return null;
  // Weeks start on Sunday, as the shared graph's do: the first column may start part way down.
  const offset = day(first.date).getUTCDay();
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const label = ctx.title ?? ctx.strings.sections.activity ?? '';
  // A label where a month starts; the first, part month only with three weeks or more before the next one.
  const starts = days.filter((d, i) => d.date.slice(8) === '01' || (i === 0 && Number(d.date.slice(8)) <= 10));
  // A month is about four columns of 1ch. Names longer than three Latin letters (Arabic, Urdu, Chinese, `janv.`) get
  // every other month and eight columns, so no two labels touch.
  const wide = starts.some((d) => /^[A-Za-zÀ-ɏ]{1,3}$/.test(month.format(day(d.date))) === false);
  const shown = new Set(starts.filter((_, i) => !wide || i % 2 === 0).map((d) => d.date));
  const span = wide ? 8 : 4;
  // A phone shows about the last 20 weeks: it starts at the first month label from there, so no name is cut.
  const lastWeek = Math.floor((days.length - 1 + offset) / 7) + 1;
  const weekOf = (date: string) => Math.floor((days.findIndex((d) => d.date === date) + offset) / 7) + 1;
  const cut = ([...shown].map(weekOf).find((w) => w >= lastWeek - 20) ?? 1) - 1;
  return (
    <Output ctx={ctx}>
      <figure className="term2-heat">
        {/* Oldest to newest, left to right, in every language: a timeline axis, as in the shared graph. */}
        <div
          role="img"
          aria-label={fill(t.graph, { label })}
          className="term2-heat-grid"
          dir="ltr"
          style={{ '--cut': cut } as CSSProperties}
        >
          {days.map((d, i) => {
            const at = i + offset;
            const week = Math.floor(at / 7) + 1;
            return (
              <Fragment key={d.date}>
                {shown.has(d.date) ? (
                  <span
                    className="term2-heat-month"
                    data-old={week <= cut || undefined}
                    style={{ '--w': week, '--s': Math.min(span, 54 - week), gridRow: 1 } as CSSProperties}
                  >
                    {month.format(day(d.date))}
                  </span>
                ) : null}
                <span
                  className="term2-heat-cell"
                  data-level={d.level}
                  data-old={week <= cut || undefined}
                  style={{ '--w': week, gridRow: (at % 7) + 2 } as CSSProperties}
                >
                  {GLYPH[d.level]}
                </span>
              </Fragment>
            );
          })}
        </div>
        {/* The total and its source at the start, the Less..More key at the end, on one row. */}
        <figcaption className="term2-heat-foot">
          <span className="term-dim">
            {fill(t.contributionsTotal, {
              count: total.toLocaleString(ctx.language),
              from: date.format(day(first.date)),
              to: date.format(day(last.date))
            })}
            {content.source?.href ? (
              <>
                {' · '}
                <a href={content.source.href} {...external(content.source.href)}>
                  {content.source.label}
                  {isHttps(content.source.href) ? <span className="sr-only">{t.newTab}</span> : null}
                </a>
              </>
            ) : null}
          </span>
          <span className="term2-heat-legend" aria-hidden>
            {t.less}
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className="term2-heat-cell" data-level={level} />
            ))}
            {t.more}
          </span>
        </figcaption>
      </figure>
    </Output>
  );
}
