import { describe, expect, it } from 'vitest';
import { CHASE } from './config';
import { free, maze, place, start, steer, steerBy, step, type Chase } from './rules';

/** A seeded random number in [0, 1), so each test plays the same board. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** Every open cell reached from the stamp's start, through the wrapping row too. */
function reach(c: Chase) {
  const seen = new Set<string>();
  const todo = [c.stamp.start];
  while (todo.length) {
    const p = todo.pop()!;
    const key = `${p.x},${p.y}`;
    if (seen.has(key) || !free(c, p.x, p.y)) continue;
    seen.add(key);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ])
      todo.push({ x: (p.x + dx! + c.cols) % c.cols, y: p.y + dy! });
  }
  return seen;
}

describe('poster chase', () => {
  it('makes a maze with every path joined, no dead end, and one row that wraps', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const c = start(49, 11, seeded(seed));
      const open = c.walls.flatMap((row, y) => row.flatMap((w, x) => (w ? [] : [`${x},${y}`])));
      expect(reach(c).size).toBe(open.length);
      expect(free(c, 0, c.tunnel) && free(c, c.cols - 1, c.tunnel)).toBe(true);
      // Only the tunnel row is open at the sides; the top and bottom are walls.
      for (let y = 0; y < c.rows; y++) if (y !== c.tunnel) expect(free(c, 0, y)).toBe(false);
      expect(c.walls[0]!.every(Boolean) && c.walls[c.rows - 1]!.every(Boolean)).toBe(true);
      // A dead end is a trap: every path cell has two ways or more.
      for (let y = 1; y < c.rows - 1; y++)
        for (let x = 1; x < c.cols - 1; x++)
          if (free(c, x, y))
            expect(
              [free(c, x + 1, y), free(c, x - 1, y), free(c, x, y + 1), free(c, x, y - 1)].filter(Boolean).length,
              `${seed} ${x},${y}`
            ).toBeGreaterThan(1);
      expect(c.food.flat().filter((f) => f === 2)).toHaveLength(4);
      expect(c.left).toBe(c.food.flat().filter(Boolean).length);
    }
  });

  it('fits small boards too', () => {
    const { walls } = maze(15, 9, seeded(9));
    expect(walls).toHaveLength(9);
    expect(walls[0]).toHaveLength(15);
  });

  it('eats dots as the stamp goes, and turns round at once', () => {
    const c = start(49, 11, seeded(7));
    steer(c, 0);
    for (let i = 0; i < 30; i++) step(c, 1 / 60, seeded(1));
    expect(c.score).toBeGreaterThan(0);
    const x = place(c.stamp).x;
    steer(c, 2);
    step(c, 1 / 60, seeded(1));
    expect(place(c.stamp).x).toBeLessThan(x);
  });

  it('turns back with two presses of the same turn button', () => {
    const c = start(49, 11, seeded(7));
    steer(c, 0);
    for (let i = 0; i < 10; i++) step(c, 1 / 60, seeded(1));
    const x = place(c.stamp).x;
    steerBy(c, 1);
    steerBy(c, 1);
    step(c, 1 / 60, seeded(1));
    expect(c.stamp.dir).toBe(2);
    expect(place(c.stamp).x).toBeLessThan(x);
  });

  it('keeps the first 3 seconds safe, then a standing stamp loses its lives and the round ends', () => {
    const c = start(49, 11, seeded(3));
    const rnd = seeded(4);
    for (let t = 0; t < 3; t += 1 / 60) step(c, 1 / 60, rnd);
    expect(c.lives).toBe(CHASE.lives);
    let on = true;
    for (let t = 0; t < 120 && on; t += 1 / 60) on = step(c, 1 / 60, rnd);
    expect(c.over).toBe(true);
    expect(c.lives).toBe(0);
    expect(on).toBe(false);
  });

  it('a paint can turns the erasers, and a caught one scores and leaves the board for a while', () => {
    const c = start(49, 11, seeded(5));
    c.fright = CHASE.fright;
    const e = c.erasers[0]!;
    e.wait = 0;
    Object.assign(e, { x: c.stamp.x, y: c.stamp.y });
    step(c, 1 / 60, seeded(1));
    expect(c.happened).toContain('catch');
    expect(c.score).toBe(CHASE.caught);
    expect(e.out).toBeGreaterThan(0);
    expect(c.lives).toBe(CHASE.lives);
  });

  it('a cleared board brings a new one with every dot back', () => {
    const c = start(49, 11, seeded(6));
    c.food = c.food.map((row) => row.map(() => 0));
    c.left = 0;
    step(c, 1 / 60, seeded(1));
    expect(c.happened).toContain('clear');
    expect(c.level).toBe(1);
    expect(c.left).toBeGreaterThan(0);
  });
});
