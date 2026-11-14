'use client';
import { ContributionGraph, ContributionGraphBlock, ContributionGraphCalendar } from '@portfolioforge/themes/classic';
import type { Day } from '../../activity/data';

/** The heat grid's reflection on the stage floor: bare cells only, no labels, tooltips or names. */
export function ActivityMirror({ days }: { days: Day[] }) {
  return (
    <div className="fg-mirror forge-mirror" aria-hidden inert>
      <ContributionGraph className="mx-auto" data={days} blockSize={12} blockMargin={2} blockRadius={0}>
        <ContributionGraphCalendar className="px-4 [direction:ltr]" hideMonthLabels>
          {({ activity, dayIndex, weekIndex }) => (
            <ContributionGraphBlock activity={activity} dayIndex={dayIndex} weekIndex={weekIndex} />
          )}
        </ContributionGraphCalendar>
      </ContributionGraph>
    </div>
  );
}
