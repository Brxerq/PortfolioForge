import { afterAll, describe, expect, it } from 'vitest';
import { differenceInMonths, parse } from 'date-fns';
import { stringsFor } from '@portfolioforge/engine';
import { fill } from '../fill';
import { formatDuration } from './view';

// The month count once came from date-fns. This is that code, kept here only to prove the plain Date math
// writes the same text for every period, today and page language.
function dateFnsDuration(
  start: string,
  end: string | undefined,
  now: Date | null,
  units: { years: string; months: string }
) {
  const y = (n: number) => fill(units.years, { n });
  const m = (n: number) => fill(units.months, { n });
  const startHasMonth = start.includes('.');
  const endHasMonth = end ? end.includes('.') : true;
  if (!startHasMonth && !end) return '';
  if (!startHasMonth && end && !endHasMonth) {
    const years = parseInt(end, 10) - parseInt(start, 10) + 1;
    return years > 0 ? y(years) : '';
  }
  const at = (str: string, last: boolean) =>
    parse(str.includes('.') ? str : `${last ? '12' : '01'}.${str}`, 'MM.yyyy', new Date());
  const startDate = at(start, false);
  if (!end && !now) return '';
  const endDate = end ? at(end, true) : now!;
  const totalMonths = differenceInMonths(endDate, startDate) + 1;
  if (totalMonths <= 0) return '';
  if (totalMonths < 12) return m(totalMonths);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return months === 0 ? y(years) : `${y(years)} ${m(months)}`;
}

const LANGUAGES = ['en', 'ar', 'es', 'fr', 'de', 'ja', 'ko', 'pt', 'ru', 'zh-Hans', 'zh-Hant'];
const ZONES = [
  'UTC',
  'Asia/Karachi',
  'America/New_York',
  'America/Santiago',
  'Australia/Lord_Howe',
  'Pacific/Kiritimati'
];
const zone = process.env.TZ;
afterAll(() => {
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

const periods: string[] = [];
for (const year of ['2019', '2020', '2024', '2025', '2026']) {
  periods.push(year);
  for (let month = 1; month <= 12; month++) periods.push(`${String(month).padStart(2, '0')}.${year}`);
}

describe('formatDuration matches date-fns', () => {
  it.each(ZONES)('in %s, for every pair of periods and many todays', (tz) => {
    process.env.TZ = tz;
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(tz);
    const nows: Date[] = [];
    for (let month = 0; month < 36; month++) {
      // The 1st at midnight is its own case in date-fns.
      nows.push(new Date(2024, month, 1));
      for (const [day, hour] of [
        [1, 13],
        [15, 9],
        [28, 23],
        [31, 12]
      ] as const)
        nows.push(new Date(2024, month, day, hour, 30));
    }
    nows.push(new Date(2024, 1, 29, 23, 59, 59, 999));
    let checked = 0;
    // Every pair in English; the other languages' year and month marks on a sample (they change no number).
    for (const [index, language] of LANGUAGES.entries()) {
      const units = stringsFor(language).section;
      const u = { years: units.years, months: units.months };
      for (const start of index === 0 ? periods : periods.filter((_, i) => i % 9 === index)) {
        for (const end of periods) {
          expect(formatDuration(start, end, null, u), `${start} ${end}`).toBe(dateFnsDuration(start, end, null, u));
          checked++;
        }
        for (const now of nows) {
          expect(formatDuration(start, undefined, now, u), `${start} ${now.toString()}`).toBe(
            dateFnsDuration(start, undefined, now, u)
          );
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(10_000);
  });
});
