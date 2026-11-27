import { afterEach, describe, expect, it, vi } from 'vitest';
import { GLOBE_SIZE, mountGlobe } from './globe';

/** A canvas, its 2D context and the page parts the globe reads, in plain objects (the tests run in Node). */
function page({ reduce = false, motion }: { reduce?: boolean; motion?: string }) {
  const raf = vi.fn(() => 1);
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce') }));
  vi.stubGlobal('document', { documentElement: { dataset: motion ? { motion } : {} } });
  vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '#336699' }));
  // The globe is on screen from the start.
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private cb: (e: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.cb([{ isIntersecting: true }]);
      }
      disconnect() {}
    }
  );
  vi.stubGlobal(
    'MutationObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
  const ctx = {
    fillStyle: '#000000',
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: vi.fn(),
    fillRect: () => {},
    beginPath: () => {},
    arc: () => {},
    stroke: () => {}
  };
  const cv = {
    width: 0,
    height: 0,
    dataset: {} as DOMStringMap,
    getContext: () => ctx
  } as unknown as HTMLCanvasElement;
  const stop = mountGlobe(cv, 0, 0, { current: null }, { current: [] }, { current: () => {} });
  return { raf, ctx, cv, stop };
}

afterEach(() => vi.unstubAllGlobals());

describe('globe motion', () => {
  it('spins on screen with motion on', () => {
    const { raf, cv } = page({});
    expect(cv.width).toBe(GLOBE_SIZE);
    expect(raf).toHaveBeenCalled();
  });

  for (const [name, opts] of [
    ['reduced motion', { reduce: true }],
    ['look.motion none', { motion: 'none' }]
  ] as const) {
    it(`draws once and starts no frame loop with ${name}`, () => {
      const { raf, ctx } = page(opts);
      expect(ctx.putImageData).toHaveBeenCalled();
      expect(raf).not.toHaveBeenCalled();
    });
  }
});
