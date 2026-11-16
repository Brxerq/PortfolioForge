'use client';
import { useRef, type PointerEvent } from 'react';
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
  GraphTip,
  type GraphTipShow
} from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../fill';
import type { Day } from './data';

const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Dates, month names and numbers in the page's language (`ctx.language`). English keeps its own `5 Mar 2026`,
 * which `Intl` would write as `Mar 5, 2026`.
 */
export function graphFormats(language: string) {
  if (language.split('-')[0]!.toLowerCase() === 'en')
    return {
      date: (iso: string) => `${Number(iso.slice(8, 10))} ${EN_MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`,
      number: (n: number) => n.toLocaleString('en-US'),
      months: undefined
    };
  // The days are calendar dates, so UTC on both sides: no time zone can move one to the day before.
  const date = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const month = new Intl.DateTimeFormat(language, { month: 'short', timeZone: 'UTC' });
  const number = new Intl.NumberFormat(language);
  return {
    date: (iso: string) => date.format(new Date(`${iso}T00:00:00Z`)),
    number: (n: number) => number.format(n),
    months: Array.from({ length: 12 }, (_, m) => month.format(Date.UTC(2000, m, 1)))
  };
}

export function ActivityGraph({
  days,
  label,
  source,
  t,
  language
}: {
  days: Day[];
  label: string;
  source?: { label: string; href?: string };
  t: SectionStrings;
  /** The page's language, `ctx.language`. */
  language: string;
}) {
  const tip = useRef<GraphTipShow>(() => {});
  const first = days[0];
  // The newest day in the data: it gets the amber "now" edge.
  const today = days[days.length - 1];
  if (!first || !today) return null;
  const f = graphFormats(language);

  return (
    <figure>
      <ContributionGraph
        className="mx-auto gap-4 py-4"
        data={days}
        blockSize={12}
        blockMargin={2}
        blockRadius={0}
        aria-label={fill(t.graph, { label })}
        labels={{ legend: { less: t.less, more: t.more }, ...(f.months && { months: f.months }) }}
      >
        {/* Left to right on purpose, also in a right-to-left language: weeks run oldest to newest like a timeline
              axis, and the month names stay where they start. The caption and legend under it follow the page. */}
        <ContributionGraphCalendar
          className="px-4 [direction:ltr] [&_[data-slot=month-labels]]:text-muted-foreground"
          aria-hidden
          data-heat
        >
          {({ activity, dayIndex, weekIndex }) => {
            const show = (anchor: Element) =>
              tip.current({
                anchor,
                text: fill(activity.count > 1 ? t.contributions : t.contribution, {
                  count: f.number(activity.count),
                  date: f.date(activity.date)
                })
              });
            // A mouse or pen, not a finger: a tap shows no tooltip.
            const enter = (e: PointerEvent<SVGGElement>) => e.pointerType !== 'touch' && show(e.currentTarget);
            return (
              <g
                onPointerEnter={enter}
                onPointerLeave={(e) => tip.current(null, e)}
                onFocus={(e) => show(e.currentTarget)}
                onBlur={() => tip.current(null)}
              >
                <ContributionGraphBlock
                  activity={activity}
                  dayIndex={dayIndex}
                  weekIndex={weekIndex}
                  data-today={activity.date === today.date ? '' : undefined}
                />
              </g>
            );
          }}
        </ContributionGraphCalendar>

        <ContributionGraphFooter className="px-4 text-sm">
          <ContributionGraphTotalCount>
            {({ totalCount }) => (
              <figcaption className="text-pretty tabular-nums">
                {fill(t.contributionsTotal, {
                  count: f.number(totalCount),
                  from: f.date(first.date),
                  to: f.date(today.date)
                })}
                {source ? (
                  <>
                    {' '}
                    {t.source}{' '}
                    {source.href ? (
                      <a
                        href={source.href}
                        className="link-underline font-normal text-foreground hover:text-foreground"
                        target="_blank"
                        rel="noopener"
                      >
                        {source.label}
                      </a>
                    ) : (
                      source.label
                    )}
                    .
                  </>
                ) : null}
              </figcaption>
            )}
          </ContributionGraphTotalCount>

          <ContributionGraphLegend aria-hidden />
        </ContributionGraphFooter>
      </ContributionGraph>
      <GraphTip show={tip} />
    </figure>
  );
}
