import { describe, expect, it } from 'vitest';
import { MATCH } from './config';
import { newMatch, step } from './rules';

describe('volleyball rules', () => {
  it('plays points until one side reaches the target, and every body stays a number', () => {
    const s = newMatch();
    // A player who stands still loses every rally: the match must still end.
    for (let i = 0; i < 600 / MATCH.step && !s.over; i++) step(s, { x: 0, jump: false, hit: false });
    for (const v of [s.p.x, s.p.y, s.c.x, s.c.y, s.b.x, s.b.y]) expect(Number.isFinite(v)).toBe(true);
    expect(s.over).toBe(true);
    expect(Math.max(s.score, s.cpu)).toBeGreaterThanOrEqual(MATCH.target);
  });

  it('starts a match at the picked target and level, kept inside the limits', () => {
    expect(newMatch(9, 2)).toMatchObject({ target: 9, level: 2 });
    expect(newMatch(99).target).toBe(MATCH.maxTarget);
    expect(newMatch()).toMatchObject({ target: MATCH.target, level: 1 });
  });
});
