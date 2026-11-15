import { describe, expect, it } from 'vitest';
import {
  burst,
  drawPixels,
  mapOk,
  mapSize,
  shake,
  shakeOffset,
  stepParticles,
  stepShake,
  type Particle,
  type Shake
} from './pixels';

describe('pixels', () => {
  it('checks a map: rows of one length, letters it knows', () => {
    expect(mapOk(['.a.', 'aba'], 'ab')).toBe(true);
    expect(mapOk(['.a', 'aba'], 'ab')).toBe(false);
    expect(mapOk(['.x.'], 'ab')).toBe(false);
    expect(mapOk([], 'ab')).toBe(false);
    expect(mapSize(['.a.', 'aba'], 1.5)).toEqual({ w: 4.5, h: 3 });
  });

  it('draws one pixel per coloured letter, mirrored when flipped', () => {
    const rects: [number, number][] = [];
    const ctx = {
      save() {},
      restore() {},
      fillRect: (x: number, y: number) => rects.push([x, y])
    } as unknown as CanvasRenderingContext2D;
    drawPixels(ctx, ['a.', '.b'], { a: 'red', b: 'blue' }, 10, 20, { size: 2 });
    expect(rects).toEqual([
      [10, 20],
      [12, 22]
    ]);
    rects.length = 0;
    drawPixels(ctx, ['a.'], { a: 'red' }, 0, 0, { size: 2, flip: true });
    expect(rects).toEqual([[2, 0]]);
  });

  it('bursts particles that fade and go', () => {
    const list: Particle[] = [];
    burst(list, 0, 0, 'red', { n: 8, life: 0.5, rnd: () => 0.5 });
    expect(list).toHaveLength(8);
    stepParticles(list, 0.25);
    expect(list).toHaveLength(8);
    stepParticles(list, 0.3);
    expect(list).toHaveLength(0);
  });

  it('shakes for its time, then stays still', () => {
    const s: Shake = { time: 0, amp: 0 };
    expect(shakeOffset(s)).toEqual({ x: 0, y: 0 });
    shake(s);
    const o = shakeOffset(s, () => 1);
    expect(o).toEqual({ x: 2, y: 2 });
    stepShake(s, 0.25);
    expect(shakeOffset(s)).toEqual({ x: 0, y: 0 });
  });
});
