import { describe, expect, it } from 'vitest';
import { MATCH } from './config';
import { aimStep, demo, newMatch, step, type Aim } from './rules';

const play = (bat: (s: ReturnType<typeof newMatch>) => Parameters<typeof step>[1]) => {
  const s = newMatch(1, MATCH.overs, 7);
  for (let i = 0; i < 900 / MATCH.step && !s.over; i++) step(s, bat(s));
  return s;
};

describe('cricket rules', () => {
  it('ends the match when the batter never swings, and every value stays a number', () => {
    const s = play(() => ({ swing: false, loft: false, aim: 0 }));
    for (const v of [s.ball.x, s.ball.y, s.ball.h, s.runs, s.wickets, s.balls]) expect(Number.isFinite(v)).toBe(true);
    expect(s.over).toBe(true);
  });

  it('scores runs when the bat meets the ball', () => {
    const s = play(demo);
    expect(s.over).toBe(true);
    expect(s.runs).toBeGreaterThan(0);
    expect(s.hits).toBeGreaterThan(0);
  });

  it('steps the aim one place a press through all five, and stops at the ends', () => {
    const seen: Aim[] = [];
    let aim: Aim = 0;
    for (const by of [-1, -1, -1, 1, 1, 1, 1, 1] as const) seen.push((aim = aimStep(aim, by)));
    expect(seen).toEqual([-1, -2, -2, -1, 0, 1, 2, 2]);
  });

  it('lofts a shot with one tap: loft only on the tick of the swing', () => {
    let lofted = 0;
    const s = newMatch(1, MATCH.overs, 7);
    for (let i = 0; i < 900 / MATCH.step && !s.over; i++) {
      const d = demo(s);
      step(s, { ...d, loft: d.swing });
      if (s.bat.loft && s.bat.hit === 'shot') lofted++;
    }
    expect(lofted).toBeGreaterThan(0);
  });
});
