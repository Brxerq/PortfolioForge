import { describe, expect, it } from 'vitest';
import { STEP } from '../canvas';
import { FEEL } from './config';
import { start, step, turn, turnBy, type Dir, type Snake } from './rules';

/** Runs `seconds`, calling `each` before every step, and says whether the round is still on. */
const run = (s: Snake, seconds: number, each: (i: number) => void = () => {}) => {
  let on = true;
  for (let i = 0; i < seconds / STEP && on; i++) {
    each(i);
    on = step(s, STEP, () => 0.5);
  }
  return on;
};

// The e2e test presses a few keys and then Pause, after up to 3 seconds: no round may end before.
describe('snake', () => {
  it('lasts more than 3 seconds with every input or none, also with bugs eaten', () => {
    const turns: ((s: Snake, i: number) => void)[] = [
      () => {},
      (s, i) => turnBy(s, i % 2 ? 1 : -1),
      (s) => turnBy(s, 1),
      (s, i) => turn(s, (i % 4) as Dir)
    ];
    for (const each of turns)
      for (const [cols, rows] of [
        [35, 8],
        [18, 10],
        [50, 10],
        [5, 4]
      ] as const) {
        const s = start(cols, rows);
        // Food everywhere: the snake grows as fast as it can.
        expect(run(s, 3, (i) => (each(s, i), (s.bugs = [{ x: (s.body[0]!.x + 1) % cols, y: s.body[0]!.y }])))).toBe(
          true
        );
        expect(s.over).toBe(false);
      }
  });

  it('starts 8 long in an S with 3 bugs off the snake, the first ahead of the head', () => {
    for (const [cols, rows] of [
      [35, 8],
      [18, 10]
    ] as const) {
      const s = start(cols, rows);
      expect(s.body).toHaveLength(FEEL.length);
      expect(new Set(s.body.map((b) => `${b.x},${b.y}`)).size).toBe(FEEL.length);
      expect(new Set(s.body.map((b) => b.y)).size).toBe(3);
      expect(s.bugs).toHaveLength(FEEL.bugs);
      for (const b of s.bugs) expect(s.body).not.toContainEqual(b);
      expect(s.bugs[0]!.y).toBe(s.body[0]!.y);
      expect(s.bugs[0]!.x).toBeGreaterThan(s.body[0]!.x);
    }
  });

  it('moves one cell at a time and wraps at the edges', () => {
    const s = start(10, 6);
    expect(s.body).toHaveLength(FEEL.length);
    s.bugs = [];
    const head = { ...s.body[0]! };
    let moves = 0;
    while (moves < 10) {
      step(s, STEP);
      moves += s.happened.filter((h) => h === 'move').length;
    }
    expect(s.body[0]).toEqual({ x: (head.x + 10) % 10, y: head.y });
    expect(s.body).toHaveLength(FEEL.length);
  });

  it('eats a bug, grows by one and scores it', () => {
    const s = start(20, 6);
    const head = s.body[0]!;
    s.bugs = [{ x: head.x + 1, y: head.y }];
    run(s, FEEL.every);
    expect(s.eaten).toBe(1);
    run(s, FEEL.every);
    expect(s.body).toHaveLength(FEEL.length + 1);
    expect(s.bugs).toHaveLength(1);
    expect(s.bugs).not.toContainEqual({ x: head.x + 1, y: head.y });
  });

  it('never turns back on itself, even with two keys in one move', () => {
    const s = start(20, 6);
    turn(s, 2);
    expect(s.turns).toEqual([]);
    turn(s, 3);
    turn(s, 2);
    expect(s.turns).toEqual([3, 2]);
    turnBy(s, 1);
    expect(s.turns).toEqual([3, 2]);
  });

  it('ends on a bite after the grace time, not before', () => {
    // A coil: the head at (5, 1) going right, into (6, 1), which is the body (not the tail end).
    const coil = (t: number) => {
      const s = start(20, 6);
      s.body = [
        { x: 5, y: 1 },
        { x: 5, y: 2 },
        { x: 5, y: 3 },
        { x: 6, y: 3 },
        { x: 7, y: 3 },
        { x: 7, y: 2 },
        { x: 7, y: 1 },
        { x: 6, y: 1 },
        { x: 6, y: 0 }
      ];
      s.dir = 0;
      s.bugs = [];
      s.wait = STEP / 2;
      s.t = t;
      return s;
    };
    expect(step(coil(0), STEP)).toBe(true);
    const late = coil(FEEL.grace);
    // The bite ends the round; the end pose plays before the round reports it is over.
    expect(step(late, STEP)).toBe(true);
    expect(late.bit).toBe(true);
    expect(late.over).toBe(true);
    expect(run(late, FEEL.end + STEP)).toBe(false);
  });

  it('moving into the cell the tail leaves is not a bite', () => {
    const s = start(20, 6);
    s.t = FEEL.grace;
    s.body = [
      { x: 5, y: 2 },
      { x: 5, y: 3 },
      { x: 6, y: 3 },
      { x: 6, y: 2 }
    ];
    s.dir = 0;
    s.bugs = [];
    s.wait = STEP / 2;
    expect(step(s, STEP)).toBe(true);
  });

  it('never ends on a timer or an open edge, even after several minutes', () => {
    const s = start(50, 10);
    s.bugs = [];
    expect(run(s, 180)).toBe(true);
    expect(s.over).toBe(false);
    for (const dir of [0, 1, 2, 3] as const) {
      const g = start(20, 10);
      g.body =
        dir === 0
          ? [
              { x: 19, y: 4 },
              { x: 18, y: 4 }
            ]
          : dir === 1
            ? [
                { x: 8, y: 9 },
                { x: 8, y: 8 }
              ]
            : dir === 2
              ? [
                  { x: 0, y: 4 },
                  { x: 1, y: 4 }
                ]
              : [
                  { x: 8, y: 0 },
                  { x: 8, y: 1 }
                ];
      g.dir = dir;
      g.bugs = [];
      g.t = 10;
      g.wait = STEP / 2;
      step(g, STEP);
      expect(g.over).toBe(false);
      expect(g.body[0]).toEqual(
        dir === 0 ? { x: 0, y: 4 } : dir === 1 ? { x: 8, y: 0 } : dir === 2 ? { x: 19, y: 4 } : { x: 8, y: 9 }
      );
    }
  });
});
