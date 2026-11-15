import { type RefObject, useEffect, useRef } from 'react';

/** The size the themed canvas games draw at on a wide game, in their own units: the strip of the field (29% as tall as wide). */
export const W = 400;
export const H = 116;
/** Canvas pixels per unit, so text and lines stay sharp when the strip is scaled up. */
export const SCALE = 2;
/** One fixed step of a game loop, in seconds. */
export const STEP = 1 / 60;

/** The page's colour tokens and fonts, as a canvas takes them. */
export type Ink = {
  bg: string;
  surface: string;
  surface2: string;
  fg: string;
  muted: string;
  border: string;
  accent: string;
  accentFg: string;
  danger: string;
  success: string;
  mono: string;
  body: string;
  /** The heading font (`--font-heading`), for big display words such as a name reveal. */
  display: string;
  /** The page is in dark mode. */
  dark: boolean;
};

const TOKENS = {
  bg: '--bg',
  surface: '--surface',
  surface2: '--surface-2',
  fg: '--fg',
  muted: '--fg-muted',
  border: '--border',
  accent: '--accent',
  accentFg: '--accent-fg',
  danger: '--danger',
  success: '--success'
} as const;

/**
 * Reads the tokens through a hidden probe's computed `color`: a token can be `color-mix(...)` or point at another
 * variable, and a canvas keeps its old colour for a value it cannot parse.
 */
export function readInk(near: HTMLElement): Ink {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  (near.parentElement ?? document.body).appendChild(probe);
  const style = getComputedStyle(probe);
  const ink = {} as Ink;
  for (const [k, v] of Object.entries(TOKENS)) {
    probe.style.color = `var(${v})`;
    ink[k as keyof typeof TOKENS] = style.color;
  }
  probe.style.fontFamily = 'var(--font-mono)';
  ink.mono = style.fontFamily || 'monospace';
  probe.style.fontFamily = 'var(--font-body)';
  ink.body = style.fontFamily || 'sans-serif';
  probe.style.fontFamily = 'var(--font-heading)';
  ink.display = style.fontFamily || ink.body;
  probe.remove();
  ink.dark = document.documentElement.classList.contains('dark');
  return ink;
}

/**
 * The drawing area in units. On a wide game it is W by H (a unit is a few screen pixels); on a narrow one it is the
 * canvas's own size in CSS pixels, so a 14 unit glyph is 14 pixels on a phone. `top` is where the scoreboard ends:
 * draw nothing that matters above it.
 */
export type View = { w: number; h: number; top: number };

/** A pointer event's place on the canvas, in drawing units. */
export function at(e: { clientX: number; clientY: number }, canvas: HTMLCanvasElement, view: View) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / (r.width || 1)) * view.w, y: ((e.clientY - r.top) / (r.height || 1)) * view.h };
}

/**
 * Draws a canvas game. It paints a still frame at once, after every render, when the canvas changes size and
 * whenever the page's colours change (mode, palette or theme: any attribute on `<html>`). While `running` and with a
 * `step`, it runs a fixed-step loop until `step` returns false (the round is over). Returns the current view.
 */
export function useCanvasGame(
  canvas: RefObject<HTMLCanvasElement | null>,
  running: boolean,
  paint: (ctx: CanvasRenderingContext2D, ink: Ink, view: View) => void,
  step?: (dt: number) => boolean
) {
  const latest = useRef({ paint, step });
  latest.current = { paint, step };
  const ink = useRef<Ink | null>(null);
  const view = useRef<View>({ w: W, h: H, top: 0 });
  const scale = useRef(SCALE);
  const draw = useRef(() => {});

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const measure = () => {
      const cw = cv.clientWidth;
      const ch = cv.clientHeight;
      if (!cw || !ch) return;
      const w = Math.min(W, cw);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      scale.current = cv.width / w;
      // The scoreboard sits over the top middle of the field.
      const board = cv.closest('.pf-game-field')?.querySelector('.pf-game-board');
      const below = board ? board.getBoundingClientRect().bottom - cv.getBoundingClientRect().top : 0;
      view.current = { w, h: (w * ch) / cw, top: Math.max(0, (below * w) / cw + 3) };
    };
    draw.current = () => {
      ink.current ??= readInk(cv);
      ctx.setTransform(scale.current, 0, 0, scale.current, 0, 0);
      latest.current.paint(ctx, ink.current, view.current);
    };
    const recolour = () => {
      ink.current = null;
      draw.current();
    };
    const watch = new MutationObserver(recolour);
    watch.observe(document.documentElement, { attributes: true });
    const resize = new ResizeObserver(() => {
      measure();
      draw.current();
    });
    resize.observe(cv);
    measure();
    draw.current();
    const stop = () => {
      watch.disconnect();
      resize.disconnect();
    };
    if (!running || !latest.current.step) return stop;

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      // A long gap (a slow frame) counts as a short one, so nothing jumps.
      acc += Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      let more = true;
      while (acc >= STEP && more) {
        acc -= STEP;
        more = latest.current.step?.(STEP) ?? false;
      }
      draw.current();
      if (more) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      stop();
    };
  }, [canvas, running]);

  // A game whose state lives in React (a turn-based one) repaints on every render.
  useEffect(() => draw.current());
  return view;
}

/** Sets a font (`ink.mono`, `ink.body` or `ink.display`) at `size` units. */
export const font = (ctx: CanvasRenderingContext2D, family: string, size: number, weight = 400) => {
  ctx.font = `${weight} ${size}px ${family}`;
};
