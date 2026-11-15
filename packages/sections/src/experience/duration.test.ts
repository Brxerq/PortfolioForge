import { describe, expect, it } from 'vitest';
import { formatDuration } from './view';

describe('formatDuration', () => {
  it('counts a year-only span the same way as one that ends in December', () => {
    expect(formatDuration('2020', '2021')).toBe('2y');
    expect(formatDuration('2020', '12.2021')).toBe('2y');
    expect(formatDuration('2020', '2020')).toBe('1y');
  });

  it('shows no length for a job still going until today is known', () => {
    expect(formatDuration('01.2020', undefined, null)).toBe('');
    expect(formatDuration('01.2020', undefined, new Date(2021, 5, 15))).toBe('1y 6m');
  });
});
