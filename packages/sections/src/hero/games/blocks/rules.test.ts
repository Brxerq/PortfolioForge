import { describe, expect, it } from 'vitest';
import { pick, solved, start } from './rules';

describe('poster puzzle', () => {
  it('starts only three swaps from a complete poster, with every tile once', () => {
    for (const random of [0, 0.2, 0.5, 0.999]) {
      const g = start(() => random);
      expect([...g.tiles].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      expect(g.tiles.filter((tile, i) => tile !== i)).toHaveLength(6);
      expect(solved(g.tiles)).toBe(false);
      expect(g.moves).toBe(0);
    }
  });
  it('selects, deselects and swaps; solving needs no timer or lives', () => {
    const g = start(() => 0.5);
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
    expect(g.moves).toBe(3);
    expect(solved(g.tiles)).toBe(true);
    pick(g, 0);
    expect(g.selected).toBeNull();
  });
});
