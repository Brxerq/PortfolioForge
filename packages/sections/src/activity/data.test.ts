import { expect, it } from 'vitest';
import { activityDays, makeActivity } from './data';
import { activitySchema } from './schema';

it('makes the same year for the same seed, ending on the given day', () => {
  const year = makeActivity(7, '2026-01-31');
  expect(year).toEqual(makeActivity(7, '2026-01-31'));
  expect(year).not.toEqual(makeActivity(8, '2026-01-31'));
  expect(year).toHaveLength(365);
  expect(year.at(-1)!.date).toBe('2026-01-31');
  expect(year.every((d) => d.level >= 0 && d.level <= 4 && (d.level === 0) === (d.count === 0))).toBe(true);
});

it('draws the real GitHub days when the builder copied them, ending on the given day', () => {
  const github = { user: 'example', counts: [3, 0, 12], levels: '204' };
  expect(activityDays({ seed: 7, end: '2026-03-01', github })).toEqual([
    { date: '2026-02-27', count: 3, level: 2 },
    { date: '2026-02-28', count: 0, level: 0 },
    { date: '2026-03-01', count: 12, level: 4 }
  ]);
  expect(activityDays({ seed: 7, end: '2026-01-31' })).toEqual(makeActivity(7, '2026-01-31'));
});

it('takes a GitHub year only with a valid user name and one count and shade a day', () => {
  const ok = { seed: 1, end: '2026-01-31', github: { user: 'example', counts: [1, 0], levels: '10' } };
  expect(activitySchema.safeParse(ok).success).toBe(true);
  for (const github of [
    { ...ok.github, user: 'a/b' },
    { ...ok.github, levels: '1' },
    { ...ok.github, levels: '15' },
    { ...ok.github, counts: Array(372).fill(0), levels: '0'.repeat(372) }
  ])
    expect(activitySchema.safeParse({ ...ok, github }).success).toBe(false);
});
