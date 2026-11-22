import { flushSync } from 'react-dom';

type Point = { x: number; y: number };

const MS = 1200;
/** How long a shape (circle, square, ...) takes to cover the page. */
const SHAPE_MS = 800;
/** The share of the circle's radius that is fully the new page. The rest is the glass rim. */
const SOLID = 0.7;

let settled: Promise<void> = Promise.resolve();
/** Ends the open circle at once. */
let endOpen = () => {};

/** Resolves when the running change is over. Pages hold heavy mount work until then. */
export const lensSettled = () => settled;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** The shapes of look.style.modeSwitch that the CSS draws (`html[data-lens='shape'][data-mode-switch=...]`). */
const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'wipe'] as const;
export type Shape = (typeof SHAPES)[number];
const isShape = (v: string | null): v is Shape => SHAPES.includes(v as Shape);

/**
 * The size the shape needs, around `at`, to cover the whole viewport (`--reveal-r` in the CSS). `at` may lie outside
 * the viewport, so each corner's offset is taken as a length.
 */
export function shapeReach(shape: Shape, at: Point, w: number, h: number) {
  const corners = [
    [at.x, at.y],
    [w - at.x, at.y],
    [at.x, h - at.y],
    [w - at.x, h - at.y]
  ].map(([x, y]) => [Math.abs(x!), Math.abs(y!)] as const);
  // Square: half its side. Diamond: centre to tip. Circle and triangle: the circle through the farthest corner
  // (the CSS doubles it for the triangle, whose inner circle is half its outer one).
  if (shape === 'square') return Math.max(...corners.flat());
  if (shape === 'diamond') return Math.max(...corners.map(([x, y]) => x + y));
  return Math.max(...corners.map(([x, y]) => Math.hypot(x, y)));
}

/**
 * Runs `update` behind a glass circle that opens from `origin` (the middle of the page when not
 * given): the new page shows inside it, see-through toward the rim. The
 * drawing is the `html[data-lens]` rules in styles/globals.css. With reduced motion or look.motion "none", or in a
 * browser without view transitions, the change is instant.
 */
async function lens(update: () => void | Promise<void>, tint: string, origin?: Point, shape?: Shape) {
  const root = document.documentElement;
  // A second call while the circle is open gets no circle of its own (that froze the tab). The open
  // circle ends and the change is made at once: no choice is dropped.
  if (root.hasAttribute('data-lens')) {
    endOpen();
    await update();
    return;
  }
  // look.motion "none" (data-motion on <html>) turns the effect off, as reduced motion does.
  const calm =
    root.getAttribute('data-motion') === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !document.startViewTransition) {
    await update();
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const at = origin ?? { x: w / 2, y: h / 2 };
  const reach = shape
    ? // A phone's visual viewport can be taller than innerHeight while its toolbar hides: cover the taller one.
      shapeReach(shape, at, w, Math.max(h, window.visualViewport?.height ?? 0))
    : Math.max(
        Math.hypot(at.x, at.y),
        Math.hypot(w - at.x, at.y),
        Math.hypot(at.x, h - at.y),
        Math.hypot(w - at.x, h - at.y)
      ) / SOLID;

  let settle = () => {};
  settled = new Promise((resolve) => (settle = resolve));

  // The rim's shine is this empty layer's own picture in the transition, drawn above the page. Shapes have none.
  const rim = document.createElement('div');
  rim.setAttribute('aria-hidden', 'true');
  rim.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;view-transition-name:lens-rim';
  if (!shape) document.body.append(rim);
  // --lens (the radius) is animated on the two circle layers only: set on the page root, it
  // restyled the whole page each frame.
  const radius = (progress: number) => Math.max(0.5, easeInOut(progress) * reach);

  // The value picks the drawing: 'lens' (the glass circle) or 'shape' (the clip-path keyframes of data-mode-switch).
  root.setAttribute('data-lens', shape ? 'shape' : 'lens');
  root.style.setProperty('--lens-x', `${at.x}px`);
  root.style.setProperty('--lens-y', `${at.y}px`);
  root.style.setProperty('--lens-tint', tint);
  root.style.setProperty('--reveal-r', `${reach}px`);
  root.style.setProperty('--reveal-ms', `${SHAPE_MS}ms`);

  // Found before the circle starts: after that, every hit test gives the root.
  // The box is read now: on a page change the opener leaves the page, and its place must still not take clicks.
  const box = document.elementFromPoint(at.x, at.y)?.closest('a, button')?.getBoundingClientRect();
  const path = location.pathname;
  let opened = 0;
  const transition = document.startViewTransition(update);
  endOpen = () => transition.skipTransition();
  // The circle's picture takes every click (the target is the root). A click ends the circle and
  // then goes to the control under it, so the page is never blocked. A click on the place of the
  // control that opened the circle does nothing: spam there started a new whole-page circle every
  // second click and froze the tab. On a new page a click goes through only where the circle
  // already showed that page: it must not hit something the user did not see.
  const pass = (e: MouseEvent) => {
    if (e.target !== root) return;
    if (box && e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom)
      return;
    const seen =
      !shape &&
      location.pathname !== path &&
      opened > 0 &&
      Math.hypot(e.clientX - at.x, e.clientY - at.y) <= radius(Math.min(1, (performance.now() - opened) / MS)) * SOLID;
    transition.skipTransition();
    void transition.finished.finally(() => {
      const under = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      if (location.pathname === path || seen) under?.click();
    });
  };
  root.addEventListener('click', pass);
  try {
    await transition.ready;
    opened = performance.now();
    // A shape is a CSS animation on the new page's picture: the transition ends with it.
    if (shape) return await transition.finished;
    const STEPS = 24;
    const frames = Array.from({ length: STEPS + 1 }, (_, i) => ({ '--lens': `${radius(i / STEPS)}px` }));
    const timing = { duration: MS, easing: 'linear', fill: 'both' as const };
    root.animate(frames, { ...timing, pseudoElement: '::view-transition-new(root)' });
    root.animate(frames, { ...timing, pseudoElement: '::view-transition-new(lens-rim)' });
    await transition.finished;
  } catch {
    // A skipped or failed transition still completes the change without animation.
  } finally {
    root.removeEventListener('click', pass);
    rim.remove();
    root.removeAttribute('data-lens');
    for (const name of ['--lens-x', '--lens-y', '--lens-tint', '--reveal-r', '--reveal-ms'])
      root.style.removeProperty(name);
    settle();
  }
}

/**
 * The light/dark change, opened from `origin`. The rim is the palette's amber (`--info`) toward the day and its light
 * accent toward the night.
 */
export const lensSwitch = (apply: () => void, origin?: Point, shape?: Shape) =>
  lens(
    () => flushSync(apply),
    document.documentElement.classList.contains('dark') ? 'var(--info)' : 'var(--colors-accent-400)',
    origin,
    shape
  );

/**
 * The light/dark switch with the effect of look.style.modeSwitch (`data-mode-switch` on <html>). `fallback` is the
 * theme's own effect when the person picked none: Classic opens the lens, Terminal and Forge switch at once.
 *
 * While an effect runs, a pointer press on the switch's own place is swallowed (as the lens always did: spam there
 * froze the tab); a press elsewhere ends the effect and goes through. Enter or Space on the focused switch is a
 * second call, which ends the effect and applies at once. The toggles carry `data-mode-toggle`: it draws nothing,
 * it only names the switch for the builder's outline (PART_TARGETS) and the tests.
 */
export function modeSwitch(apply: () => void, origin?: Point, fallback: 'lens' | 'instant' = 'lens') {
  const pick = document.documentElement.getAttribute('data-mode-switch');
  if (isShape(pick)) return lensSwitch(apply, origin, pick);
  // No data-mode-switch: look.style.modeSwitch is unset (the engine leaves it out), so the theme's own switch.
  if (pick !== 'lens' && fallback === 'instant') return Promise.resolve(apply());
  return lensSwitch(apply, origin);
}
