import { describe, expect, it } from 'vitest';
import { STEP } from '../canvas';
import { PLANE } from './config';
import * as r from './rules';

const STRIP = { w: 400, h: 116, top: 16 };
const PHONE = { w: 343, h: 257, top: 40 };
const seeded =
  (seed = 1) =>
  () =>
    ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// The e2e test presses a few keys and then Pause, after up to 3 seconds: no round may end before.
describe('fold', () => {
  it.each([
    ['strip', STRIP],
    ['phone', PHONE]
  ])('has no hazard before 4 seconds and lasts past it on the %s, with any input', (_, area) => {
    for (const pitch of [-1, 0, 1]) {
      const f = r.start(area);
      const rnd = seeded();
      let on = true;
      for (let i = 0; i < 3.9 / STEP && on; i++) on = r.step(f, STEP, pitch, rnd);
      expect(on).toBe(true);
      expect(f.things.filter((t) => t.kind !== 'clip')).toHaveLength(0);
      expect(f.clipped).toBe(true);
      expect(f.lives).toBe(PLANE.lives);
    }
  });

  it('climbs on Up, dives on Down, glides down slowly otherwise, and stops at the ceiling and floor', () => {
    const y = (pitch: number, s = 0.5) => {
      const f = r.start(STRIP);
      f.time = r.FOLD.fold;
      const from = f.y;
      for (let i = 0; i < s / STEP; i++) r.step(f, STEP, pitch);
      return f.y - from;
    };
    expect(y(-1)).toBeLessThan(-10);
    expect(y(1)).toBeGreaterThan(10);
    expect(y(0)).toBeGreaterThan(0);
    expect(y(0)).toBeLessThan(y(1));
    const f = r.start(STRIP);
    f.time = r.FOLD.fold;
    for (let i = 0; i < 5 / STEP; i++) r.step(f, STEP, 1);
    expect(f.y).toBe(r.floor(f));
    expect(f.lives).toBe(PLANE.lives);
  });

  it('takes no input while the sheet folds', () => {
    const f = r.start(STRIP);
    const from = f.y;
    for (let i = 0; i < 0.5 / STEP; i++) r.step(f, STEP, -1);
    expect(f.y).toBe(from);
  });

  it('loses a plane on a blot, which vanishes, is safe for a moment, and ends after the last', () => {
    const f = r.start(STRIP);
    f.time = 10;
    for (let n = PLANE.lives; n > 0; n--) {
      f.safe = 0;
      f.things = [{ kind: 'blot', x: r.planeX(f), y: f.y, r: 6, w: 0, h: 0, hit: false, seed: 0 }];
      expect(r.step(f, STEP, 0)).toBe(n > 1);
      expect(f.lives).toBe(n - 1);
      expect(f.hit?.kind).toBe('blot');
      // A hazard that was hit is gone from the page.
      expect(f.things).not.toContain(f.hit);
    }
    const g = r.start(STRIP);
    g.time = 10;
    g.safe = 1;
    g.things = [{ kind: 'stamp', x: r.planeX(g), y: g.y, r: 8, w: 0, h: 0, hit: false, seed: 0 }];
    r.step(g, STEP, 0);
    expect(g.lives).toBe(PLANE.lives);
  });

  it('hits a headline block by its box, and picks up a clip, counted on its own', () => {
    const f = r.start(STRIP);
    const head = { kind: 'head' as const, x: r.planeX(f) - 5, y: f.y - 2, r: 0, w: 20, h: 30, hit: false, seed: 0 };
    expect(r.touches(head, r.planeX(f), f.y, r.planeR(f))).toBe(true);
    expect(r.touches({ ...head, y: f.y + 20 }, r.planeX(f), f.y, r.planeR(f))).toBe(false);
    f.time = 10;
    f.next = Infinity;
    f.clipped = true;
    f.things = [{ kind: 'clip', x: r.planeX(f), y: f.y, r: 5, w: 0, h: 0, hit: false, seed: 0 }];
    r.step(f, STEP, 0);
    expect(f.clips).toBe(1);
    expect(f.things).toHaveLength(0);
    // Clips are counted on their own: the score is the columns flown.
    expect(r.score(f)).toBe(0);
  });

  it('counts a column per column width flown', () => {
    const f = r.start(STRIP);
    f.dist = r.FOLD.column * 37 + 1;
    expect(r.columns(f)).toBe(37);
  });

  it('spawns one thing at a time, inside the band, off the right edge', () => {
    const f = r.start(PHONE);
    const rnd = seeded(7);
    for (let i = 0; i < 50; i++) {
      const t = r.spawn(f, rnd);
      expect(t.x).toBeGreaterThan(PHONE.w);
      if (t.kind === 'head') {
        expect(t.y).toBeGreaterThanOrEqual(r.ceil(f) - 0.01);
        expect(t.y + t.h).toBeLessThanOrEqual(r.floor(f) + 0.01);
      } else {
        expect(t.y - t.r).toBeGreaterThanOrEqual(r.ceil(f) - 0.01);
        expect(t.y + t.r).toBeLessThanOrEqual(r.floor(f) + 0.01);
      }
    }
  });
});
