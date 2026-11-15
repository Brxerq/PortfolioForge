import { Fragment } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { makeActivity } from '../../activity/data';
import type { ActivityContent } from '../../activity/schema';
import { fill } from '../../fill';
import { external, Key, Output, wordsOf } from './tier2-kit';

/** One block glyph per heat level, least to most. */
const GLYPH = ['·', '░', '▒', '▓', '█'];
/** A day as YYYY-MM-DD, read as UTC so every time zone draws the same day. */
const day = (d: string) => new Date(`${d}T00:00:00Z`);

/** `git log --heatmap`: the year as a 53 x 7 grid of block glyphs, months above, the total and source under it. */
export default function TerminalActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const t = ctx.strings.section;
  const w = wordsOf(ctx);
  const date = new Intl.DateTimeFormat(ctx.language, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
  const month = new Intl.DateTimeFormat(ctx.language, { month: 'short', timeZone: 'UTC' });
  const days = makeActivity(content.seed, content.end);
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
  return (
    <Output ctx={ctx} command="git log --since=1.year --heatmap" quiet>
      <figure className="term2-heat">
        {/* Oldest to newest, left to right, in every language: a timeline axis, as in the shared graph. */}
        <div role="img" aria-label={fill(t.graph, { label })} className="term2-heat-grid" dir="ltr">
          {days.map((d, i) => {
            const at = i + offset;
            const week = Math.floor(at / 7) + 1;
            return (
              <Fragment key={d.date}>
                {shown.has(d.date) ? (
                  <span
                    className="term2-heat-month"
                    style={{ gridColumn: `${week} / span ${Math.min(span, 54 - week)}`, gridRow: 1 }}
                  >
                    {month.format(day(d.date))}
                  </span>
                ) : null}
                <span
                  className="term2-heat-cell"
                  data-level={d.level}
                  style={{ gridColumn: week, gridRow: (at % 7) + 2 }}
                >
                  {GLYPH[d.level]}
                </span>
              </Fragment>
            );
          })}
        </div>
        <figcaption className="term-dim">
          {fill(t.contributionsTotal, {
            count: total.toLocaleString(ctx.language),
            from: date.format(day(first.date)),
            to: date.format(day(last.date))
          })}
          {content.source ? (
            <span className="term2-line">
              <Key>{w.t2Remote}</Key>{' '}
              {content.source.href ? (
                <a href={content.source.href} {...external(content.source.href)}>
                  {content.source.label}
                  {content.source.href.startsWith('https://') ? <span className="sr-only">{t.newTab}</span> : null}
                </a>
              ) : (
                content.source.label
              )}
            </span>
          ) : null}
        </figcaption>
      </figure>
    </Output>
  );
}
