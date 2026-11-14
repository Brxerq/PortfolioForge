import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS } from '@portfolioforge/schema';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { modeSwitch, shapeReach, type Shape } from './lens-switch';

// A Windows checkout may have CRLF line ends.
const css = readFileSync(fileURLToPath(new URL('./classic.css', import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const SHAPES = STYLE_OPTIONS.modeSwitch.slice(1);

/** The few parts of the DOM the switch touches, in plain objects (the tests run in Node). */
function fakePage({
  pick,
  calm = false,
  transitions = true
}: {
  pick: string | null;
  calm?: boolean;
  transitions?: boolean;
}) {
  // null: look.style.modeSwitch is unset, and the engine writes no data-mode-switch.
  const attrs = new Map<string, string>(pick ? [['data-mode-switch', pick]] : []);
  const seen: (string | undefined)[] = [];
  const root = {
    getAttribute: (n: string) => attrs.get(n) ?? null,
    hasAttribute: (n: string) => attrs.has(n),
    setAttribute: (n: string, v: string) => attrs.set(n, v),
    removeAttribute: (n: string) => attrs.delete(n),
    style: { setProperty: () => {}, removeProperty: () => {} },
    classList: { contains: () => false },
    animate: () => {},
    addEventListener: () => {},
    removeEventListener: () => {}
  };
  const startViewTransition = vi.fn((update: () => void) => {
    seen.push(attrs.get('data-lens'));
    update();
    return { ready: Promise.resolve(), finished: Promise.resolve(), skipTransition: () => {} };
  });
  vi.stubGlobal('document', {
    documentElement: root,
    body: { append: () => {} },
    createElement: () => ({ setAttribute: () => {}, style: {}, remove: () => {} }),
    elementFromPoint: () => null,
    ...(transitions ? { startViewTransition } : {})
  });
  vi.stubGlobal('window', { innerWidth: 800, innerHeight: 600, matchMedia: () => ({ matches: calm }) });
  vi.stubGlobal('location', { pathname: '/' });
  return { attrs, seen, startViewTransition };
}

afterEach(() => vi.unstubAllGlobals());

describe('light/dark switch effects (look.style.modeSwitch)', () => {
  it.each(SHAPES)('%s has a clip-path rule and keyframes', (shape) => {
    expect(css).toContain(`html[data-lens='shape'][data-mode-switch='${shape}']::view-transition-new(root)`);
    const frames = css.split(`@keyframes pf-reveal-${shape} {`)[1]?.split('\n}')[0] ?? '';
    expect(frames).toContain('clip-path:');
  });
  it('wipe comes in from the other side in right-to-left pages', () => {
    expect(css).toContain("[data-mode-switch='wipe'][dir='rtl']::view-transition-new(root)");
    expect(css).toContain('@keyframes pf-reveal-wipe-rtl {');
  });

  it.each(SHAPES)('%s runs a view transition drawn by the shape rules', async (shape) => {
    const page = fakePage({ pick: shape });
    const apply = vi.fn();
    await modeSwitch(apply, { x: 10, y: 10 }, 'instant');
    expect(apply).toHaveBeenCalledOnce();
    expect(page.seen).toEqual(['shape']);
    expect(page.attrs.has('data-lens')).toBe(false);
  });
  it('unset in Classic is the glass circle (lens)', async () => {
    const page = fakePage({ pick: null });
    await modeSwitch(vi.fn());
    expect(page.seen).toEqual(['lens']);
  });
  it('unset in Terminal and Forge switches at once', async () => {
    const page = fakePage({ pick: null });
    const apply = vi.fn();
    await modeSwitch(apply, undefined, 'instant');
    expect(apply).toHaveBeenCalledOnce();
    expect(page.startViewTransition).not.toHaveBeenCalled();
  });
  it('an explicit lens is the lens in Terminal and Forge too', async () => {
    const page = fakePage({ pick: 'lens' });
    await modeSwitch(vi.fn(), undefined, 'instant');
    expect(page.seen).toEqual(['lens']);
  });
  it.each(STYLE_OPTIONS.modeSwitch)('%s is instant with reduced motion', async (pick) => {
    const page = fakePage({ pick, calm: true });
    const apply = vi.fn();
    await modeSwitch(apply);
    expect(apply).toHaveBeenCalledOnce();
    expect(page.startViewTransition).not.toHaveBeenCalled();
  });
  it.each(STYLE_OPTIONS.modeSwitch)('%s is instant with look.motion "none"', async (pick) => {
    const page = fakePage({ pick });
    page.attrs.set('data-motion', 'none');
    const apply = vi.fn();
    await modeSwitch(apply);
    expect(apply).toHaveBeenCalledOnce();
    expect(page.startViewTransition).not.toHaveBeenCalled();
  });
  it.each(STYLE_OPTIONS.modeSwitch)('%s is instant without view transitions', async (pick) => {
    fakePage({ pick, transitions: false });
    const apply = vi.fn();
    await modeSwitch(apply);
    expect(apply).toHaveBeenCalledOnce();
  });
  it('a second press during a transition switches at once', async () => {
    const page = fakePage({ pick: 'circle' });
    page.attrs.set('data-lens', 'shape');
    const apply = vi.fn();
    await modeSwitch(apply);
    expect(apply).toHaveBeenCalledOnce();
    expect(page.startViewTransition).not.toHaveBeenCalled();
  });
});

// Each shape at its full size must cover the viewport's four corners (all shapes are convex, so then all of it).
// The triangle is the CSS one: point down, tip 2r below the switch, base r above it, half-base 1.7321r.
const covers: Record<Exclude<Shape, 'wipe'>, (dx: number, dy: number, r: number) => boolean> = {
  circle: (dx, dy, r) => Math.hypot(dx, dy) <= r + 1e-6,
  square: (dx, dy, r) => Math.abs(dx) <= r && Math.abs(dy) <= r,
  diamond: (dx, dy, r) => Math.abs(dx) + Math.abs(dy) <= r + 1e-6,
  triangle: (dx, dy, r) => dy >= -r && Math.abs(dx) <= (1.7321 * (2 * r - dy)) / 3
};
const VIEWPORTS = { desktop: [1280, 800], phone: [390, 844] } as const;
const ORIGINS = {
  corner: (w: number) => ({ x: w, y: 0 }),
  centre: (w: number, h: number) => ({ x: w / 2, y: h / 2 }),
  'top-bar switch': (w: number) => ({ x: w - 30, y: 28 }),
  'outside, above left': () => ({ x: -60, y: -40 }),
  'outside, right': (w: number, h: number) => ({ x: w + 120, y: h / 2 })
};
describe('each shape covers the viewport when it is full size', () => {
  for (const [shape, inside] of Object.entries(covers))
    for (const [size, [w, h]] of Object.entries(VIEWPORTS))
      for (const [where, at] of Object.entries(ORIGINS))
        it(`${shape}, ${size}, from ${where}`, () => {
          const o = at(w, h);
          const r = shapeReach(shape as Shape, o, w, h);
          for (const [x, y] of [
            [0, 0],
            [w, 0],
            [0, h],
            [w, h]
          ])
            expect(inside(x! - o.x, y! - o.y, r), `corner ${x},${y}`).toBe(true);
        });
});
