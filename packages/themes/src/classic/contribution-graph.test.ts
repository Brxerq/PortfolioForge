import { afterAll, describe, expect, it } from 'vitest';
import {
  type Day,
  differenceInCalendarDays,
  eachDayOfInterval,
  formatISO,
  getDay,
  getMonth,
  nextDay,
  parseISO,
  subWeeks
} from 'date-fns';
import { type Activity, getMonthLabels, groupByWeeks } from './contribution-graph';

// The weeks once came from date-fns. This is that code, kept here only to prove the UTC day math groups the same
// days into the same weeks and months, in any time zone and from any first weekday.
function dateFnsWeeks(activities: Activity[], weekStart: Day) {
  const sorted = [...activities].sort((a, b) => a.date.localeCompare(b.date));
  const calendar = new Map(activities.map((a) => [a.date, a]));
  const filled = eachDayOfInterval({ start: parseISO(sorted[0]!.date), end: parseISO(sorted.at(-1)!.date) }).map(
    (day) => {
      const date = formatISO(day, { representation: 'date' });
      return calendar.get(date) ?? { date, count: 0, level: 0 };
    }
  );
  const firstDate = parseISO(filled[0]!.date);
  const firstCalendarDate = getDay(firstDate) === weekStart ? firstDate : subWeeks(nextDay(firstDate, weekStart), 1);
  const padded = [
    ...(new Array(differenceInCalendarDays(firstDate, firstCalendarDate)).fill(undefined) as Activity[]),
    ...filled
  ];
  return new Array(Math.ceil(padded.length / 7)).fill(undefined).map((_, w) => padded.slice(w * 7, w * 7 + 7));
}

const MONTHS = 'abcdefghijkl'.split('');
function dateFnsMonthLabels(weeks: Array<Array<Activity | undefined>>) {
  return weeks
    .reduce<Array<{ weekIndex: number; label: string }>>((labels, week, weekIndex) => {
      const month = MONTHS[getMonth(parseISO(week.find(Boolean)!.date))]!;
      const prev = labels.at(-1);
      return weekIndex === 0 || !prev || prev.label !== month ? labels.concat({ weekIndex, label: month }) : labels;
    }, [])
    .filter(({ weekIndex }, index, labels) => {
      if (index === 0) return labels[1] && labels[1].weekIndex - weekIndex >= 3;
      if (index === labels.length - 1) return weeks.slice(weekIndex).length >= 3;
      return true;
    });
}

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const DAY = 86_400_000;
/** A year of days from `end` back, with holes, as the activity data has. */
function year(end: string, length: number, holes: number) {
  const days: Activity[] = [];
  const last = Date.parse(`${end}T00:00:00Z`);
  for (let i = length - 1; i >= 0; i--)
    if (i % holes !== 1) days.push({ date: iso(last - i * DAY), count: i % 5, level: i % 5 });
  return days;
}

const ZONES = ['UTC', 'Asia/Karachi', 'America/New_York', 'Europe/London', 'America/Santiago', 'Australia/Lord_Howe'];
const zone = process.env.TZ;
afterAll(() => {
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

describe('the contribution graph weeks match date-fns', () => {
  it.each(ZONES)('in %s', (tz) => {
    process.env.TZ = tz;
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(tz);
    const ends = ['2026-01-31', '2024-02-29', '2025-03-30', '2025-10-26', '2025-11-02', '2000-12-31', '2023-01-01'];
    for (const end of ends)
      for (const length of [1, 6, 7, 8, 60, 365, 366, 400])
        for (const weekStart of [0, 1, 2, 3, 4, 5, 6] as Day[]) {
          const data = year(end, length, length > 8 ? 9 : 1000);
          const weeks = groupByWeeks(data, weekStart);
          expect(weeks, `${end} ${length} ${weekStart}`).toEqual(dateFnsWeeks(data, weekStart));
          expect(getMonthLabels(weeks, MONTHS)).toEqual(dateFnsMonthLabels(weeks));
        }
  });
});
