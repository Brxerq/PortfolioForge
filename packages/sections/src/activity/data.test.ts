import { expect, it } from 'vitest';
import { makeActivity } from './data';

it('makes the same year for the same seed, ending on the given day', () => {
  const year = makeActivity(7, '2026-01-31');
  expect(year).toEqual(makeActivity(7, '2026-01-31'));
  expect(year).not.toEqual(makeActivity(8, '2026-01-31'));
  expect(year).toHaveLength(365);
  expect(year.at(-1)!.date).toBe('2026-01-31');
  expect(year.every((d) => d.level >= 0 && d.level <= 4 && (d.level === 0) === (d.count === 0))).toBe(true);
});
