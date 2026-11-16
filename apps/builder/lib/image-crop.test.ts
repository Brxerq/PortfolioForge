import { describe, expect, it } from 'vitest';
import { defaultRatio, fit, keyCrop, keyStep, outSize, RATIOS, resizeBy, resizeTo, startCrop } from './image-crop';

const inside = (c: { x: number; y: number; w: number; h: number }, W: number, H: number) =>
  c.x >= 0 && c.y >= 0 && c.x + c.w <= W && c.y + c.h <= H;

describe('crop maths', () => {
  it('starts square for faces and the favicon, wide for covers and scenes, free elsewhere (logos too)', () => {
    expect(['avatar', 'favicon'].map(defaultRatio)).toEqual(['1:1', '1:1']);
    expect(['cover', 'scene', 'ogImage'].map(defaultRatio)).toEqual(['16:9', '16:9', '16:9']);
    expect([undefined, 'image', 'gallery', 'logo'].map(defaultRatio)).toEqual(['free', 'free', 'free', 'free']);
  });

  it('starts with the largest centred crop of the ratio, or the whole picture', () => {
    expect(startCrop(1200, 800, null)).toEqual({ x: 0, y: 0, w: 1200, h: 800 });
    expect(startCrop(1200, 800, 1)).toEqual({ x: 200, y: 0, w: 800, h: 800 });
    expect(startCrop(800, 1200, RATIOS['16:9'])).toEqual({ x: 0, y: 375, w: 800, h: 450 });
    expect(startCrop(1601, 900, RATIOS['16:9'])).toEqual({ x: 1, y: 0, w: 1600, h: 900 });
  });

  it('keeps the ratio, the bounds and a 16 px minimum', () => {
    expect(fit({ x: -50, y: 900, w: 300, h: 10 }, 1000, 1000, 1)).toEqual({ x: 0, y: 700, w: 300, h: 300 });
    expect(fit({ x: 0, y: 0, w: 5000, h: 5000 }, 1000, 600, 1)).toEqual({ x: 0, y: 0, w: 600, h: 600 });
    expect(fit({ x: 10, y: 10, w: 2, h: 2 }, 1000, 600, null)).toEqual({ x: 10, y: 10, w: 16, h: 16 });
    // In a picture under 16 px, the minimum is its shorter side.
    expect(fit({ x: 0, y: 0, w: 1, h: 1 }, 8, 4, null)).toEqual({ x: 0, y: 0, w: 4, h: 4 });
    const wide = fit({ x: 0, y: 0, w: 1000, h: 0 }, 1000, 300, RATIOS['16:9']);
    expect(wide.h).toBe(300);
    expect(Math.abs(wide.w / wide.h - 16 / 9)).toBeLessThan(0.01);
  });

  it('moves and resizes by key in 2% steps of each side, never past the edge', () => {
    const W = 1000;
    const H = 500;
    expect([keyStep(W), keyStep(H), keyStep(10)]).toEqual([20, 10, 1]);
    const c = startCrop(W, H, 1); // 500 x 500 at x 250
    expect(keyCrop(c, 'ArrowRight', false, W, H, 1)).toEqual({ ...c, x: 270 });
    expect(keyCrop(c, 'ArrowUp', false, W, H, 1)).toEqual(c);
    expect(keyCrop(c, 'ArrowLeft', true, W, H, 1)).toEqual({ x: 260, y: 10, w: 480, h: 480 });
    expect(keyCrop(c, '-', false, W, H, 1)).toEqual({ x: 260, y: 10, w: 480, h: 480 });
    expect(keyCrop(c, '_', false, W, H, 1)).toEqual(keyCrop(c, '-', false, W, H, 1));
    expect(keyCrop(c, '=', false, W, H, 1)).toEqual(c);
    expect(keyCrop(c, 'a', false, W, H, 1)).toBeNull();
    // Free: Shift with left and right is the width, with up and down the height.
    const f = { x: 100, y: 100, w: 200, h: 200 };
    expect(keyCrop(f, 'ArrowRight', true, W, H, null)).toEqual({ x: 90, y: 100, w: 220, h: 200 });
    expect(keyCrop(f, 'ArrowUp', true, W, H, null)).toEqual({ x: 100, y: 105, w: 200, h: 190 });
    expect(keyCrop(f, 'ArrowDown', false, W, H, null)).toEqual({ ...f, y: 110 });
    let far = f;
    for (let i = 0; i < 100; i++) far = keyCrop(far, 'ArrowDown', false, W, H, null)!;
    expect(far).toEqual({ x: 100, y: 300, w: 200, h: 200 });
    for (let i = 0; i < 100; i++) far = keyCrop(far, '+', false, W, H, null)!;
    expect(far).toEqual({ x: 0, y: 0, w: 1000, h: 500 });
  });

  it('resizes from the corner up to the edge, in the ratio', () => {
    const c = { x: 600, y: 100, w: 100, h: 100 };
    expect(resizeTo(c, 900, 900, 1000, 500, 1)).toEqual({ x: 600, y: 100, w: 400, h: 400 });
    expect(resizeTo(c, 900, 50, 1000, 500, null)).toEqual({ x: 600, y: 100, w: 400, h: 50 });
    expect(inside(resizeBy(c, 2000, 0, 1000, 500, 1), 1000, 500)).toBe(true);
  });

  it('scales the saved picture to at most 2000 px a side, a square exactly square', () => {
    expect(outSize({ w: 4000, h: 3000 }, 2000)).toEqual({ w: 2000, h: 1500 });
    expect(outSize({ w: 3001, h: 3001 }, 2000)).toEqual({ w: 2000, h: 2000 });
    expect(outSize({ w: 333, h: 333 }, 2000)).toEqual({ w: 333, h: 333 });
    expect(outSize({ w: 1600, h: 900 }, 256)).toEqual({ w: 256, h: 144 });
    for (let s = 2001; s < 2100; s += 7) {
      const o = outSize({ w: s, h: s }, 2000);
      expect(o.w).toBe(o.h);
    }
  });
});
