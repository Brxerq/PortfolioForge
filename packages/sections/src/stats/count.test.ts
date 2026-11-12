import { describe, expect, it } from 'vitest';
import { countAt } from './count';

describe('countAt', () => {
  it('starts at zero and ends on the number', () => {
    expect(countAt(40, 0)).toBe('0');
    expect(countAt(40, 1)).toBe('40');
    expect(countAt(40, 2)).toBe('40');
  });

  it('never passes the number on the way', () => {
    for (let p = 0; p <= 1; p += 0.05) expect(Number(countAt(40, p))).toBeLessThanOrEqual(40);
  });

  it('keeps the decimal places of the number', () => {
    expect(countAt(4.9, 0)).toBe('0.0');
    expect(countAt(4.9, 1)).toBe('4.9');
  });
});
