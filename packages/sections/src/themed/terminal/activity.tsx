import { Fragment } from 'react';
import { format, parseISO } from 'date-fns';
import type { VariantProps } from '@portfolioforge/engine';
import { makeActivity } from '../../activity/data';
import type { ActivityContent } from '../../activity/schema';
import { fill } from '../../fill';
import { external, Key, Output } from './tier2-kit';

/** One block glyph per heat level, least to most. */
const GLYPH = ['·', '░', '▒', '▓', '█'];
const date = (d: string) => format(parseISO(d), 'd MMM yyyy');

/** `git log --heatmap`: the year as a 53 x 7 grid of block glyphs, months above, the total and source under it. */
export default function TerminalActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const t = ctx.strings.section;
  const days = makeActivity(content.seed, content.end);
  const first = days[0];
  const last = days[days.length - 1];
  if (!first || !last) return null;
  // Weeks start on Sunday, as the shared graph's do: the first column may start part way down.
  const offset = parseISO(first.date).getDay();
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const label = ctx.title ?? ctx.strings.sections.activity ?? 'Activity';
  return (
    <Output ctx={ctx} kind="activity" command="git log --since=1.year --heatmap" quiet>
      <figure className="term2-heat">
        {/* Oldest to newest, left to right, in every language: a timeline axis, as in the shared graph. */}
        <div role="img" aria-label={fill(t.graph, { label })} className="term2-heat-grid" dir="ltr">
          {days.map((d, i) => {
            const at = i + offset;
            const week = Math.floor(at / 7) + 1;
            // A label where a month starts; the first, part month only when it has room before the next one.
            const month = d.date.slice(8) === '01' || (i === 0 && Number(d.date.slice(8)) < 18);
            return (
              <Fragment key={d.date}>
                {month ? (
                  <span className="term2-heat-month" style={{ gridColumn: week, gridRow: 1 }}>
                    {format(parseISO(d.date), 'MMM')}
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
            count: total.toLocaleString('en-US'),
            from: date(first.date),
            to: date(last.date)
          })}
          {content.source ? (
            <span className="term2-line">
              <Key hidden>remote:</Key> <span className="sr-only">{t.source} </span>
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
