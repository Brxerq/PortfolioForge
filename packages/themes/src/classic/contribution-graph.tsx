// Credit: https://www.kibo-ui.com/components/contribution-graph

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

const DEFAULT_MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DEFAULT_LABELS: Labels = {
  months: DEFAULT_MONTH_LABELS,
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  totalCount: '{{count}} activities in {{year}}',
  legend: {
    less: 'Less',
    more: 'More'
  }
};

// The ramp is the --heat-* tokens in styles/globals.css: one set for light, one for dark.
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

type ContributionGraphContextType = {
  data: Activity[];
  weeks: Week[];
  blockMargin: number;
  blockRadius: number;
  blockSize: number;
  fontSize: number;
  labels: Labels;
  labelHeight: number;
  maxLevel: number;
  totalCount: number;
  weekStart: WeekDay;
  year: number;
  width: number;
  height: number;
};

const ContributionGraphContext = createContext<ContributionGraphContextType | null>(null);

const useContributionGraph = () => {
  const context = useContext(ContributionGraphContext);

  if (!context) {
    throw new Error('ContributionGraph components must be used within a ContributionGraph');
  }

  return context;
};

const fillHoles = (activities: Activity[]): Activity[] => {
  if (activities.length === 0) {
    return [];
  }

  // Sort activities by date to ensure correct date range
  const sortedActivities = [...activities].sort((a, b) => a.date.localeCompare(b.date));

  const calendar = new Map<string, Activity>(activities.map((a) => [a.date, a]));

  const firstActivity = sortedActivities[0] as Activity;
  const lastActivity = sortedActivities.at(-1);

  if (!lastActivity) {
    return [];
  }

  const days: string[] = [];
  for (let t = utcDay(firstActivity.date); t <= utcDay(lastActivity.date); t += DAY_MS) {
    days.push(new Date(t).toISOString().slice(0, 10));
  }

  return days.map((date) => {
    if (calendar.has(date)) {
      return calendar.get(date) as Activity;
    }

    return {
      date,
      count: 0,
      level: 0
    };
  });
};

export const groupByWeeks = (activities: Activity[], weekStart: WeekDay = 0): Week[] => {
  if (activities.length === 0) {
    return [];
  }

  const normalizedActivities = fillHoles(activities);
  const firstActivity = normalizedActivities[0] as Activity;
  // The days before the first one in its week, back to `weekStart`.
  const padding = (new Date(utcDay(firstActivity.date)).getUTCDay() - weekStart + 7) % 7;

  const paddedActivities = [...(new Array(padding).fill(undefined) as Activity[]), ...normalizedActivities];

  const numberOfWeeks = Math.ceil(paddedActivities.length / 7);

  return new Array(numberOfWeeks)
    .fill(undefined)
    .map((_, weekIndex) => paddedActivities.slice(weekIndex * 7, weekIndex * 7 + 7));
};

export const getMonthLabels = (weeks: Week[], monthNames: string[] = DEFAULT_MONTH_LABELS): MonthLabel[] => {
  return weeks
    .reduce<MonthLabel[]>((labels, week, weekIndex) => {
      const firstActivity = week.find((activity) => activity !== undefined);

      if (!firstActivity) {
        throw new Error(`Unexpected error: Week ${weekIndex + 1} is empty: [${week}].`);
      }

      const month = monthNames[monthOf(firstActivity.date)];

      if (!month) {
        const monthName = new Date(firstActivity.date).toLocaleString('en-US', {
          month: 'short'
        });
        throw new Error(`Unexpected error: undefined month label for ${monthName}.`);
      }

      const prevLabel = labels.at(-1);

      if (weekIndex === 0 || !prevLabel || prevLabel.label !== month) {
        return labels.concat({ weekIndex, label: month });
      }

      return labels;
    }, [])
    .filter(({ weekIndex }, index, labels) => {
      const minWeeks = 3;

      if (index === 0) {
        return labels[1] && labels[1].weekIndex - weekIndex >= minWeeks;
      }

      if (index === labels.length - 1) {
        return weeks.slice(weekIndex).length >= minWeeks;
      }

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
  labels: labelsProp = undefined,
  maxLevel: maxLevelProp = 4,
  style = {},
  totalCount: totalCountProp = undefined,
  weekStart = 0,
  className,
  ...props
}: ContributionGraphProps) => {
  const maxLevel = Math.max(1, maxLevelProp);
  const weeks = useMemo(() => groupByWeeks(data, weekStart), [data, weekStart]);
  const LABEL_MARGIN = 8;

  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const labelHeight = fontSize + LABEL_MARGIN;

  const year = data.length > 0 ? Number(data[0]!.date.slice(0, 4)) : new Date().getFullYear();

  const totalCount =
    typeof totalCountProp === 'number' ? totalCountProp : data.reduce((sum, activity) => sum + activity.count, 0);

  const width = weeks.length * (blockSize + blockMargin) - blockMargin;
  const height = labelHeight + (blockSize + blockMargin) * 7 - blockMargin;

  if (data.length === 0) {
    return null;
  }

  return (
    <ContributionGraphContext.Provider
      value={{
        data,
        weeks,
        blockMargin,
        blockRadius,
        blockSize,
        fontSize,
        labels,
        labelHeight,
        maxLevel,
        totalCount,
        weekStart,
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
    </ContributionGraphContext.Provider>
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
  const { blockSize, blockMargin, blockRadius, labelHeight, maxLevel } = useContributionGraph();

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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- kept off the <svg>
  title: _title,
  hideMonthLabels = false,
  className,
  children,
  ...props
}: ContributionGraphCalendarProps) => {
  const { weeks, width, height, blockSize, blockMargin, labels } = useContributionGraph();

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
            if (!activity) {
              return null;
            }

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
  const { totalCount, year, labels } = useContributionGraph();

  if (children) {
    return <>{children({ totalCount, year })}</>;
  }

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
  const { labels, maxLevel, blockSize, blockRadius, blockMargin } = useContributionGraph();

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
