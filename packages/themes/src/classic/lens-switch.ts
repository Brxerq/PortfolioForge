import { flushSync } from 'react-dom';

type Point = { x: number; y: number };

const MS = 1200;
/** The share of the circle's radius that is fully the new page. The rest is the glass rim. */
const SOLID = 0.7;

let settled: Promise<void> = Promise.resolve();
/** Ends the open circle at once. */
let endOpen = () => {};

/** Resolves when the running change is over. Pages hold heavy mount work until then. */
export const lensSettled = () => settled;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Runs `update` behind a glass circle that opens from `origin` (the middle of the page when not
 * given): the new page shows inside it, see-through toward the rim. The
 * drawing is the `html[data-lens]` rules in styles/globals.css. With reduced motion, or in a
 * browser without view transitions, the change is instant.
 */
async function lens(update: () => void | Promise<void>, tint: string, origin?: Point) {
  const root = document.documentElement;
  // A second call while the circle is open gets no circle of its own (that froze the tab). The open
  // circle ends and the change is made at once: no choice is dropped.
  if (root.hasAttribute('data-lens')) {
    endOpen();
    await update();
    return;
  }
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !document.startViewTransition) {
    await update();
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const at = origin ?? { x: w / 2, y: h / 2 };
  const reach =
    Math.max(
      Math.hypot(at.x, at.y),
      Math.hypot(w - at.x, at.y),
      Math.hypot(at.x, h - at.y),
      Math.hypot(w - at.x, h - at.y)
    ) / SOLID;

  let settle = () => {};
  settled = new Promise((resolve) => (settle = resolve));

  // The rim's shine is this empty layer's own picture in the transition, drawn above the page.
  const rim = document.createElement('div');
  rim.setAttribute('aria-hidden', 'true');
  rim.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;view-transition-name:lens-rim';
  document.body.append(rim);
  // --lens (the radius) is animated on the two circle layers only: set on the page root, it
  // restyled the whole page each frame.
  const radius = (progress: number) => Math.max(0.5, easeInOut(progress) * reach);

  root.setAttribute('data-lens', '');
  root.style.setProperty('--lens-x', `${at.x}px`);
  root.style.setProperty('--lens-y', `${at.y}px`);
  root.style.setProperty('--lens-tint', tint);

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
    for (const name of ['--lens-x', '--lens-y', '--lens-tint']) root.style.removeProperty(name);
    settle();
  }
}

/** The light/dark change, opened from `origin`. The rim is amber toward the day and blue toward the night. */
export const lensSwitch = (apply: () => void, origin?: Point) =>
  lens(() => flushSync(apply), document.documentElement.classList.contains('dark') ? '#ffc24a' : '#5b84f7', origin);
