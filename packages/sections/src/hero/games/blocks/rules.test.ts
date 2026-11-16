import { describe, expect, it } from 'vitest';
import { leastSwaps, pick, solved, start } from './rules';

describe('poster puzzle', () => {
  it('starts 5 to 7 swaps from a complete poster, with every tile once', () => {
    const seen = new Set<number>();
    for (const random of [0, 0.2, 0.5, 0.7, 0.999]) {
      const g = start(() => random);
      expect([...g.tiles].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      const least = leastSwaps(g.tiles);
      expect(least).toBeGreaterThanOrEqual(5);
      expect(least).toBeLessThanOrEqual(7);
      seen.add(least);
      expect(solved(g.tiles)).toBe(false);
      expect(g.moves).toBe(0);
    }
    // Not the same puzzle length every round, so the best score means something.
    expect(seen.size).toBeGreaterThan(1);
  });
  it('selects, deselects and swaps; solving needs no timer or lives', () => {
    const g = start(() => 0.5);
    const least = leastSwaps(g.tiles);
    pick(g, 0);
    expect(g.selected).toBe(0);
    pick(g, 0);
    expect(g.selected).toBeNull();
    expect(g.moves).toBe(0);
    for (let at = 0; at < g.tiles.length; at++)
      if (g.tiles[at] !== at) {
        const other = g.tiles.indexOf(at);
        pick(g, at);
        pick(g, other);
      }
    expect(g.over).toBe(true);
    expect(g.moves).toBe(least);
    expect(solved(g.tiles)).toBe(true);
    pick(g, 0);
    expect(g.selected).toBeNull();
  });
});
