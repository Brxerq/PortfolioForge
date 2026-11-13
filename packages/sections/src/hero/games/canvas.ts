'use client';
import { type RefObject, useEffect, useRef } from 'react';

/** Palette colours for a canvas, read from the page tokens so they follow the palette and light or dark. */
export type Ink = { fg: string; muted: string; accent: string; line: string; surface: string };

function ink(el: HTMLElement): Ink {
  const s = getComputedStyle(el);
  const v = (name: string) => s.getPropertyValue(name).trim();
  return { fg: v('--fg'), muted: v('--fg-muted'), accent: v('--accent'), line: v('--border'), surface: v('--surface') };
}

/**
 * Runs `step` once a frame while `running`, with the time since the last frame in seconds (at most 0.05, so a
 * slow frame does not jump). Draws one still frame when it is not running. Sizes the canvas to its box.
 */
export function useCanvasLoop(
  canvas: RefObject<HTMLCanvasElement | null>,
  running: boolean,
  step: (ctx: CanvasRenderingContext2D, dt: number, w: number, h: number, ink: Ink) => void
) {
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const size = () => {
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const frame = (dt: number) => latest.current(ctx, dt, el.clientWidth, el.clientHeight, ink(el));
    if (!running) {
      frame(0);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frame(Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    addEventListener('resize', size);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', size);
    };
  }, [canvas, running]);
}
