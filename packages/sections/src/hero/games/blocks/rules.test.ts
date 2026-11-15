import { describe, expect, it } from 'vitest';
import { STEP } from '../canvas';
import { BREAKER } from './config';
import * as r from './rules';

const STRIP = { len: 400, wide: 100 };
const PHONE = { len: 200, wide: 320 };
/** A seeded random, so a run is the same each time. */
const seeded =
  (seed = 1) =>
  () =>
    ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// The e2e test presses a few keys and then Pause, after up to 3 seconds: no round may end before.
describe('blocks', () => {
  it('has a wall of BREAKER.blocks blocks', () => {
    expect(r.start(STRIP).broken).toHaveLength(BREAKER.blocks);
    expect(r.ALONG * r.ACROSS).toBe(BREAKER.blocks);
  });

  it.each([
    ['strip', STRIP],
    ['phone', PHONE]
  ])('lasts more than 3 seconds on the %s, serving at once with the paddle parked away, or idle', (_, field) => {
    for (const move of [-1, 0, 1]) {
      const g = r.start(field);
      const rnd = seeded();
      let on = true;
      for (let i = 0; i < 3.2 / STEP && on; i++) {
        r.serve(g, rnd);
        on = r.step(g, STEP, move, rnd);
      }
      expect(on).toBe(true);
    }
  });

  it('serves by itself after a rest, and not again in the lock after a lost ball', () => {
    const g = r.start(STRIP);
    expect(r.serve(g)).toBe(false);
    for (let i = 0; i < r.SERVE_AFTER / STEP + 2; i++) r.step(g, STEP, 0);
    expect(g.resting).toBeNull();
    expect(g.ball.va).toBeGreaterThan(0);
  });

  it('breaks a block the ball meets, scores 10 and bounces back', () => {
    const g = r.start(STRIP);
    const k = r.block(g.field, 0, 3);
    g.resting = null;
    g.ball = { a: k.a0 - 5, c: (k.c0 + k.c1) / 2, va: 300, vc: 0 };
    r.step(g, STEP, 0);
    expect(g.hits).toEqual([{ i: 0, j: 3 }]);
    expect(g.broken[3]).toBe(true);
    expect(g.score).toBe(r.POINTS);
    expect(g.ball.va).toBeLessThan(0);
  });

  it('sends the ball back off the paddle, steeper near its end', () => {
    const g = r.start(STRIP);
    const s = r.sizes(g.field);
    g.resting = null;
    g.ball = { a: s.face + s.thick + s.r + 1, c: g.paddle + s.half * 0.8, va: -200, vc: 0 };
    r.step(g, STEP, 0);
    expect(g.ball.va).toBeGreaterThan(0);
    expect(g.ball.vc).toBeGreaterThan(0);
  });

  it('loses a ball past the paddle and ends after the last', () => {
    const g = r.start(STRIP);
    for (let n = BREAKER.balls; n > 0; n--) {
      g.resting = null;
      g.ball = { a: -10, c: 5, va: -100, vc: 0 };
      expect(r.step(g, STEP, 0)).toBe(n > 1);
      expect(g.balls).toBe(n - 1);
    }
    expect(g.over).toBe(true);
  });

  it('ends when every block is broken', () => {
    const g = r.start(STRIP);
    g.broken.fill(true);
    g.broken[0] = false;
    const k = r.block(g.field, 0, 0);
    g.resting = null;
    g.ball = { a: k.a0 - 2, c: (k.c0 + k.c1) / 2, va: 300, vc: 0 };
    expect(r.step(g, STEP, 0)).toBe(false);
    expect(r.brokenCount(g)).toBe(BREAKER.blocks);
  });

  it('keeps the score and blocks when the field turns, with the ball back on the paddle', () => {
    const g = r.start(STRIP);
    g.broken[5] = true;
    g.score = 10;
    g.resting = null;
    r.refit(g, PHONE);
    expect(g.field).toEqual(PHONE);
    expect(g.resting).not.toBeNull();
    expect([g.score, g.broken[5]]).toEqual([10, true]);
  });
});
