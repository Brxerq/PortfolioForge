import { describe, expect, it } from 'vitest';
import { STEP } from '../canvas';
import { PLANE } from './config';
import * as r from './rules';
const STRIP = { w: 400, h: 200, top: 24 };
const PHONE = { w: 343, h: 257, top: 40 };
const run = (f: r.Flight, seconds: number, flap = false) => {
  let on = true;
  for (let i = 0; i < seconds / STEP && on; i++) on = r.step(f, STEP, flap, () => 0.5);
  return on;
};
describe('paper plane', () => {
  it.each([STRIP, PHONE])('gives a safe opening, then gravity makes ignoring the controls lose', (area) => {
    const f = r.start(area);
    expect(run(f, 3.2)).toBe(true);
    expect(f.lives).toBe(PLANE.lives);
    expect(f.things.every((t) => t.kind === 'clip')).toBe(true);
    expect(run(f, 15)).toBe(false);
  });
  it('one flap gives lift and gravity brings the plane down; no input during folding', () => {
    const f = r.start(STRIP),
      y = f.y;
    run(f, 0.5, true);
    expect(f.y).toBe(y);
    f.time = r.FOLD.fold;
    r.step(f, STEP, true);
    expect(f.vy).toBeLessThan(0);
    const after = f.vy;
    r.step(f, STEP, false);
    expect(f.vy).toBeGreaterThan(after);
    run(f, 0.8, false);
    expect(f.vy).toBeGreaterThanOrEqual(0);
  });
  it.each([STRIP, PHONE])('spawns paired clippings with a clear, reachable gap and a clip', (area) => {
    const f = r.start(area);
    let previous = f.gapY;
    for (let i = 0; i < 30; i++) {
      f.time = i * 4;
      f.things = [];
      r.spawn(f, () => (i % 2 ? 0.99 : 0.01));
      const [upper, lower, clip] = f.things;
      expect(upper!.x).toBeGreaterThan(area.w);
      expect(lower!.y - (upper!.y + upper!.h)).toBeGreaterThanOrEqual(r.planeR(f) * 4.3 - 0.01);
      expect(Math.abs(f.gapY - previous)).toBeLessThanOrEqual((r.floor(f) - r.ceil(f)) * 0.25 + 0.01);
      expect(r.touches(upper!, upper!.x + upper!.w / 2, f.gapY, r.planeR(f))).toBe(false);
      expect(r.touches(lower!, lower!.x + lower!.w / 2, f.gapY, r.planeR(f))).toBe(false);
      expect(clip!.y).toBe(f.gapY);
      previous = f.gapY;
    }
  });
  it('charges one life for a gate, gives recovery time, and counts a passed gate just once', () => {
    const f = r.start(STRIP);
    f.time = 10;
    f.next = Infinity;
    f.clipped = true;
    const gate = r.spawn(f, () => 0.5);
    f.things = f.things.filter((t) => t.kind === 'head');
    for (const t of f.things) t.x = r.planeX(f);
    f.y = r.ceil(f);
    r.step(f, STEP, false);
    expect(f.lives).toBe(PLANE.lives - 1);
    expect(f.safe).toBeGreaterThan(0);
    const g = r.start(STRIP);
    g.time = 10;
    g.safe = 100;
    g.next = Infinity;
    g.clipped = true;
    const passed = { ...gate, x: r.planeX(g) - r.planeR(g) - gate.w - 1 };
    g.things = [passed];
    r.step(g, STEP, false);
    r.step(g, STEP, false);
    expect(r.score(g)).toBe(1);
  });
  it('keeps a round playable after a resize', () => {
    const f = r.start(STRIP);
    r.spawn(f);
    f.passed = 4;
    r.refit(f, PHONE);
    expect(f.things).toEqual([]);
    expect(f.y).toBeGreaterThanOrEqual(r.ceil(f));
    expect(f.y).toBeLessThanOrEqual(r.floor(f));
    expect(r.score(f)).toBe(4);
  });

  it.each([STRIP, PHONE])('varies tower widths, heights, openings and spacing at the same difficulty', (area) => {
    const f = r.start(area);
    f.time = 20;
    const widths = new Set<number>(),
      heights = new Set<number>(),
      gaps = new Set<number>();
    for (const roll of [0.01, 0.3, 0.7, 0.99]) {
      f.things = [];
      r.spawn(f, () => roll);
      const [upper, lower] = f.things;
      widths.add(upper!.w);
      heights.add(upper!.h);
      gaps.add(lower!.y - upper!.y - upper!.h);
    }
    expect(widths.size).toBe(4);
    expect(heights.size).toBeGreaterThan(1);
    expect(gaps.size).toBe(4);
    const spacing = (roll: number) => {
      const g = r.start(area);
      g.time = r.FOLD.calm;
      g.clipped = true;
      r.step(g, STEP, false, () => roll);
      return g.next - g.dist;
    };
    expect(spacing(0.99)).toBeGreaterThan(spacing(0.01));
  });

  it('lets the smaller plane miss an obstacle just beyond its new outline', () => {
    const f = r.start(STRIP);
    const obstacle: r.Thing = {
      kind: 'head',
      x: r.planeX(f) - 5,
      y: f.y + 6 * f.k,
      r: 0,
      w: 10,
      h: 20,
      hit: false,
      seed: 0
    };
    expect(r.touches(obstacle, r.planeX(f), f.y, r.planeR(f))).toBe(false);
    expect(r.touches(obstacle, r.planeX(f), f.y, 8 * f.k)).toBe(true);
  });
});
