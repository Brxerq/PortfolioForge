'use client';
import { format, parseISO } from 'date-fns';
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
  UiTooltip
} from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../fill';
import type { Day } from './data';

const { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } = UiTooltip;

export function ActivityGraph({
  days,
  label,
  source,
  t
}: {
  days: Day[];
  label: string;
  source?: { label: string; href?: string };
  t: SectionStrings;
}) {
  const first = days[0];
  // The newest day in the data: it gets the amber "now" edge.
  const today = days[days.length - 1];
  if (!first || !today) return null;

  return (
    <TooltipProvider>
      <figure>
        <ContributionGraph
          className="mx-auto gap-4 py-4"
          data={days}
          blockSize={12}
          blockMargin={2}
          blockRadius={0}
          aria-label={fill(t.graph, { label })}
          labels={{ legend: { less: t.less, more: t.more } }}
        >
          {/* Left to right on purpose, also in a right-to-left language: weeks run oldest to newest like a timeline
              axis, and the month names stay where they start. The caption and legend under it follow the page. */}
          <ContributionGraphCalendar
            className="px-4 [direction:ltr] [&_[data-slot=month-labels]]:text-muted-foreground"
            aria-hidden
            data-heat
          >
            {({ activity, dayIndex, weekIndex }) => (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <g>
                      <ContributionGraphBlock
                        activity={activity}
                        dayIndex={dayIndex}
                        weekIndex={weekIndex}
                        data-today={activity.date === today.date ? '' : undefined}
                      />
                    </g>
                  }
                />
                <TooltipContent className="font-sans">
                  <p>
                    {fill(activity.count > 1 ? t.contributions : t.contribution, {
                      count: activity.count,
                      date: format(parseISO(activity.date), 'd MMM yyyy')
                    })}
                  </p>
                </TooltipContent>
              </Tooltip>
            )}
          </ContributionGraphCalendar>

          <ContributionGraphFooter className="px-4 text-sm">
            <ContributionGraphTotalCount>
              {({ totalCount }) => (
                <figcaption className="text-pretty tabular-nums">
                  {fill(t.contributionsTotal, {
                    count: totalCount.toLocaleString('en-US'),
                    from: format(parseISO(first.date), 'd MMM yyyy'),
                    to: format(parseISO(today.date), 'd MMM yyyy')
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
      </figure>
    </TooltipProvider>
  );
}
