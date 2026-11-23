'use client';

import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode
} from 'react';

import { cn } from './cn';

export type Activity = {
  date: string;
  count: number;
  level: number;
};

type Week = Array<Activity | undefined>;
/** 0 is Sunday, as `Date.getDay`. */
type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

// The days are calendar dates (`2026-03-05`), so they are counted in UTC: no time zone or clock change moves one.
const DAY_MS = 86_400_000;
const utcDay = (date: string) => Date.parse(`${date}T00:00:00Z`);
const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);
const monthOf = (date: string) => Number(date.slice(5, 7)) - 1;

export type Labels = {
  months?: string[];
  weekdays?: string[];
  totalCount?: string;
  legend?: {
    less?: string;
    more?: string;
  };
};

type MonthLabel = {
  weekIndex: number;
  label: string;
};

const DEFAULT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DEFAULT_LABELS: Labels = {
  months: DEFAULT_MONTHS,
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  totalCount: '{{count}} activities in {{year}}',
  legend: {
    less: 'Less',
    more: 'More'
  }
};

// The ramp is the --heat-* tokens in classic.css: one set for light, one for dark.
const THEME = cn(
  'data-[level="0"]:fill-muted-foreground/5',
  'data-[level="1"]:fill-[var(--heat-1)]',
  'data-[level="2"]:fill-[var(--heat-2)]',
  'data-[level="3"]:fill-[var(--heat-3)]',
  'data-[level="4"]:fill-[var(--heat-4)]'
);

// The same fills set once on the calendar, so its ~365 cells don't each repeat the classes.
const CALENDAR_THEME = cn(
  "[&_rect[data-level='0']]:fill-muted-foreground/5",
  "[&_rect[data-level='1']]:fill-[var(--heat-1)]",
  "[&_rect[data-level='2']]:fill-[var(--heat-2)]",
  "[&_rect[data-level='3']]:fill-[var(--heat-3)]",
  "[&_rect[data-level='4']]:fill-[var(--heat-4)]"
);

type GraphState = {
  weeks: Week[];
  blockMargin: number;
  blockRadius: number;
  blockSize: number;
  labels: Labels;
  labelHeight: number;
  maxLevel: number;
  totalCount: number;
  year: number;
  width: number;
  height: number;
};

const GraphContext = createContext<GraphState | null>(null);

const useGraph = () => {
  const graph = useContext(GraphContext);
  if (!graph) throw new Error('ContributionGraph components must be used within a ContributionGraph');
  return graph;
};

/** Every day from the first to the last activity, with a zero day wherever the data has none. */
function fillDays(activities: Activity[]): Activity[] {
  if (activities.length === 0) return [];
  const byDate = new Map(activities.map((a) => [a.date, a]));
  const sorted = [...activities].sort((a, b) => a.date.localeCompare(b.date));
  const last = utcDay(sorted.at(-1)!.date);
  const days: Activity[] = [];
  for (let t = utcDay(sorted[0]!.date); t <= last; t += DAY_MS) {
    const date = isoDay(t);
    days.push(byDate.get(date) ?? { date, count: 0, level: 0 });
  }
  return days;
}

export const groupByWeeks = (activities: Activity[], weekStart: WeekDay = 0): Week[] => {
  const days = fillDays(activities);
  if (days.length === 0) return [];
  // Empty cells before the first day, back to the first day of its week.
  const padding = (new Date(utcDay(days[0]!.date)).getUTCDay() - weekStart + 7) % 7;
  const cells: Week = [...new Array<undefined>(padding).fill(undefined), ...days];
  const weeks: Week[] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
};

export const getMonthLabels = (weeks: Week[], monthNames: string[] = DEFAULT_MONTHS): MonthLabel[] => {
  const starts: MonthLabel[] = [];
  weeks.forEach((week, weekIndex) => {
    const first = week.find((activity) => activity !== undefined);
    if (!first) throw new Error(`Unexpected error: Week ${weekIndex + 1} is empty: [${week}].`);
    const label = monthNames[monthOf(first.date)];
    if (!label) throw new Error(`Unexpected error: undefined month label for ${first.date}.`);
    // A month gets a label at the first week it starts in.
    if (starts.at(-1)?.label !== label) starts.push({ weekIndex, label });
  });
  // A label at either end that has fewer than 3 weeks of room would be cut off, so it is left out.
  const minWeeks = 3;
  return starts.filter(({ weekIndex }, index, list) => {
    if (index === 0) return list[1] !== undefined && list[1].weekIndex - weekIndex >= minWeeks;
    if (index === list.length - 1) return weeks.length - weekIndex >= minWeeks;
    return true;
  });
};

export type ContributionGraphProps = HTMLAttributes<HTMLDivElement> & {
  data: Activity[];
  blockMargin?: number;
  blockRadius?: number;
  blockSize?: number;
  fontSize?: number;
  labels?: Labels;
  maxLevel?: number;
  style?: CSSProperties;
  totalCount?: number;
  weekStart?: WeekDay;
  children: ReactNode;
  className?: string;
};

export const ContributionGraph = ({
  data,
  blockMargin = 4,
  blockRadius = 2,
  blockSize = 12,
  fontSize = 14,
  labels: labelsProp,
  maxLevel: maxLevelProp = 4,
  style = {},
  totalCount: totalCountProp,
  weekStart = 0,
  className,
  ...props
}: ContributionGraphProps) => {
  const maxLevel = Math.max(1, maxLevelProp);
  const weeks = useMemo(() => groupByWeeks(data, weekStart), [data, weekStart]);
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  // Room under the grid for the month names: the font size plus a gap.
  const labelHeight = fontSize + 8;
  const year = data.length > 0 ? Number(data[0]!.date.slice(0, 4)) : new Date().getFullYear();
  const totalCount = totalCountProp ?? data.reduce((sum, activity) => sum + activity.count, 0);
  const width = weeks.length * (blockSize + blockMargin) - blockMargin;
  const height = labelHeight + (blockSize + blockMargin) * 7 - blockMargin;

  if (data.length === 0) return null;

  return (
    <GraphContext.Provider
      value={{
        weeks,
        blockMargin,
        blockRadius,
        blockSize,
        labels,
        labelHeight,
        maxLevel,
        totalCount,
        year,
        width,
        height
      }}
    >
      <div
        className={cn('flex w-max max-w-full flex-col gap-2', className)}
        style={{ fontSize, ...style }}
        {...props}
      />
    </GraphContext.Provider>
  );
};

export type ContributionGraphBlockProps = HTMLAttributes<SVGRectElement> & {
  activity: Activity;
  dayIndex: number;
  weekIndex: number;
};

export const ContributionGraphBlock = ({
  activity,
  dayIndex,
  weekIndex,
  className,
  ...props
}: ContributionGraphBlockProps) => {
  const { blockSize, blockMargin, blockRadius, labelHeight, maxLevel } = useGraph();

  if (activity.level < 0 || activity.level > maxLevel) {
    throw new RangeError(
      `Provided activity level ${activity.level} for ${activity.date} is out of range. It must be between 0 and ${maxLevel}.`
    );
  }

  return (
    <rect
      className={className}
      data-level={activity.level}
      height={blockSize}
      rx={blockRadius || undefined}
      ry={blockRadius || undefined}
      width={blockSize}
      x={(blockSize + blockMargin) * weekIndex}
      y={labelHeight + (blockSize + blockMargin) * dayIndex}
      {...props}
      // --w is the week: the CSS draws the year in from the oldest week to the newest.
      style={{ '--w': weekIndex, ...props.style } as CSSProperties}
    />
  );
};

export type ContributionGraphCalendarProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  hideMonthLabels?: boolean;
  className?: string;
  children: (props: { activity: Activity; dayIndex: number; weekIndex: number }) => ReactNode;
};

export const ContributionGraphCalendar = ({
  hideMonthLabels = false,
  className,
  children,
  ...props
}: ContributionGraphCalendarProps) => {
  const { weeks, width, height, blockSize, blockMargin, labels } = useGraph();

  const monthLabels = useMemo(() => getMonthLabels(weeks, labels.months), [weeks, labels.months]);

  // When the year is wider than the screen, it opens on the newest weeks. scrollLeft, so the page does not move.
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollLeft = el.scrollWidth;
    // A month name the scroller's edge would cut is hidden, at the start, while scrolling and after a resize.
    // Measured, not computed: the names have other widths in other languages.
    const fit = () => {
      const box = el.getBoundingClientRect();
      for (const text of el.querySelectorAll<SVGTextElement>('[data-slot=month-labels] text')) {
        const r = text.getBoundingClientRect();
        text.style.visibility = r.left < box.left - 0.5 || r.right > box.right + 0.5 ? 'hidden' : '';
      }
    };
    fit();
    el.addEventListener('scroll', fit, { passive: true });
    window.addEventListener('resize', fit);
    return () => {
      el.removeEventListener('scroll', fit);
      window.removeEventListener('resize', fit);
    };
  }, [weeks]);

  return (
    <div
      ref={scroller}
      className={cn('no-scrollbar max-w-full scroll-fade-x overflow-x-auto overflow-y-hidden', className)}
      {...props}
    >
      <svg
        className={cn('block overflow-visible', CALENDAR_THEME)}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
      >
        {!hideMonthLabels && (
          <g data-slot="month-labels" className="fill-current">
            {monthLabels.map(({ label, weekIndex }) => (
              <text dominantBaseline="hanging" key={weekIndex} x={(blockSize + blockMargin) * weekIndex}>
                {label}
              </text>
            ))}
          </g>
        )}
        {weeks.map((week, weekIndex) =>
          week.map((activity, dayIndex) => {
            if (!activity) return null;
            return <Fragment key={`${weekIndex}-${dayIndex}`}>{children({ activity, dayIndex, weekIndex })}</Fragment>;
          })
        )}
      </svg>
    </div>
  );
};

export type ContributionGraphFooterProps = HTMLAttributes<HTMLDivElement>;

export const ContributionGraphFooter = ({ className, ...props }: ContributionGraphFooterProps) => (
  <div className={cn('flex flex-wrap gap-1 whitespace-nowrap sm:gap-x-4', className)} {...props} />
);

export type ContributionGraphTotalCountProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  children?: (props: { totalCount: number; year: number }) => ReactNode;
};

export const ContributionGraphTotalCount = ({ className, children, ...props }: ContributionGraphTotalCountProps) => {
  const { totalCount, year, labels } = useGraph();

  if (children) return <>{children({ totalCount, year })}</>;

  return (
    <div className={cn('text-muted-foreground', className)} {...props}>
      {labels.totalCount
        ? labels.totalCount.replace('{{count}}', String(totalCount)).replace('{{year}}', String(year))
        : `${totalCount} activities in ${year}`}
    </div>
  );
};

export type ContributionGraphLegendProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  children?: (props: { level: number }) => ReactNode;
};

export const ContributionGraphLegend = ({ className, children, ...props }: ContributionGraphLegendProps) => {
  const { labels, maxLevel, blockSize, blockRadius, blockMargin } = useGraph();

  return (
    <div className={cn('ms-auto flex items-center', className)} style={{ gap: blockMargin }} {...props}>
      <span className="me-1 text-muted-foreground">{labels.legend?.less || 'Less'}</span>

      {new Array(maxLevel + 1).fill(undefined).map((_, level) =>
        children ? (
          <Fragment key={level}>{children({ level })}</Fragment>
        ) : (
          // Decorative: the Less and More words name the scale. A <title> here was read as part of the page title.
          <svg aria-hidden height={blockSize} key={level} width={blockSize}>
            <rect
              className={cn(THEME)}
              data-level={level}
              height={blockSize}
              rx={blockRadius}
              ry={blockRadius}
              width={blockSize}
            />
          </svg>
        )
      )}

      <span className="ms-1 text-muted-foreground">{labels.legend?.more || 'More'}</span>
    </div>
  );
};
