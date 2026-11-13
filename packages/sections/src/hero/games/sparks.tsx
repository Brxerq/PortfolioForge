'use client';
import { type KeyboardEvent, type MouseEvent, useRef } from 'react';
import { useCanvasLoop } from './canvas';
import type { GameProps } from './registry';

const BUCKET = 0.16; // bucket width, share of the stage
const MISSES = 3;

type Spark = { x: number; y: number; v: number };

/** Sparks fall; a bucket moves left and right to catch them. Each catch is a point; three misses end it. */
export default function Sparks({ running, onScore, onOver, label }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef({ x: 0.5, dir: 0, sparks: [] as Spark[], wait: 0.4, score: 0, misses: 0, done: false });

  useCanvasLoop(canvas, running, (ctx, dt, w, h, ink) => {
    const g = s.current;
    if (!g.done && dt > 0) {
      g.x = Math.min(1 - BUCKET / 2, Math.max(BUCKET / 2, g.x + g.dir * dt * 0.9));
      // Faster and more often as the score grows.
      g.wait -= dt;
      if (g.wait <= 0) {
        g.sparks.push({ x: 0.05 + Math.random() * 0.9, y: 0, v: 0.35 + Math.random() * 0.2 + g.score * 0.012 });
        g.wait = Math.max(0.35, 1.1 - g.score * 0.03);
      }
      for (const p of g.sparks) p.y += p.v * dt;
      const caught = g.sparks.filter((p) => p.y >= 0.86 && p.y < 0.95 && Math.abs(p.x - g.x) < BUCKET / 2);
      const missed = g.sparks.filter((p) => p.y >= 1);
      g.sparks = g.sparks.filter((p) => !caught.includes(p) && !missed.includes(p));
      if (caught.length) onScore((g.score += caught.length));
      g.misses += missed.length;
      if (g.misses >= MISSES) {
        g.done = true;
        onOver();
      }
    }
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink.accent;
    for (const p of g.sparks) ctx.fillRect(p.x * w - 3, p.y * h - 3, 6, 6);
    ctx.fillStyle = ink.fg;
    ctx.fillRect((g.x - BUCKET / 2) * w, h * 0.9, BUCKET * w, h * 0.06);
    // Misses left, as small squares in the corner.
    ctx.fillStyle = ink.muted;
    for (let i = 0; i < MISSES - g.misses; i++) ctx.fillRect(w - 14 - i * 12, 8, 8, 8);
  });

  const key = (e: KeyboardEvent, down: boolean) => {
    const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!dir) return;
    e.preventDefault();
    s.current.dir = down ? dir : s.current.dir === dir ? 0 : s.current.dir;
  };
  // Hold a button to move: a tap, not a drag (WCAG 2.5.7).
  const hold = (dir: number) => ({
    // Enter or Space on the focused button (a click with no pointer) moves one step.
    onClick: (e: MouseEvent) => {
      if (e.detail === 0) s.current.x = Math.min(1 - BUCKET / 2, Math.max(BUCKET / 2, s.current.x + dir * 0.1));
    },
    onPointerDown: () => (s.current.dir = dir),
    onPointerUp: () => (s.current.dir = 0),
    onPointerLeave: () => (s.current.dir = 0),
    onPointerCancel: () => (s.current.dir = 0)
  });

  return (
    <div className="pf-game-play">
      <canvas
        ref={canvas}
        className="pf-game-canvas"
        tabIndex={0}
        role="img"
        aria-label={label}
        onKeyDown={(e) => key(e, true)}
        onKeyUp={(e) => key(e, false)}
      />
      <div className="pf-game-pad">
        <button type="button" className="pf-button" aria-label="Move left" disabled={!running} {...hold(-1)}>
          ◀
        </button>
        <button type="button" className="pf-button" aria-label="Move right" disabled={!running} {...hold(1)}>
          ▶
        </button>
      </div>
    </div>
  );
}
