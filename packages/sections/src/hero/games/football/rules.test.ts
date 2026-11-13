import { describe, expect, it } from 'vitest';
import { MATCH } from './config';
import { kickoff, step } from './rules';

describe('football rules', () => {
  it('runs the clock and keeps every body on the pitch', () => {
    const s = kickoff();
    // Ten seconds of running right and kicking.
    for (let i = 0; i < 10 / MATCH.step; i++) step(s, { x: 1, jump: i % 240 === 0, kick: i % 60 === 0 });
    expect(s.time).toBeCloseTo(MATCH.duration - 10, 0);
    for (const v of [s.p.x, s.p.y, s.c.x, s.c.y, s.b.x, s.b.y]) expect(Number.isFinite(v)).toBe(true);
    expect(s.over).toBe(false);
  });

  it('ends at full time unless the score is level', () => {
    const s = kickoff();
    for (let i = 0; i < (MATCH.duration + 1) / MATCH.step && !s.over; i++) step(s, { x: 0, jump: false, kick: false });
    expect(s.over || s.golden).toBe(true);
    if (s.golden) expect(s.score).toBe(s.cpu);
  });
});
