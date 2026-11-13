import { describe, expect, it } from 'vitest';
import { MATCH } from './config';
import { demo, newMatch, step } from './rules';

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
});
