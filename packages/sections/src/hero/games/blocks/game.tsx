'use client';
import { useEffect, useRef, useState } from 'react';
import { fill } from '../../../fill';
import { H, SCALE, useCanvasGame, W, type View } from '../canvas';
import { useGameKeys } from '../keys';
import { burst, shake, shakeOffset, stepParticles, stepShake, type Shake } from '../pixels';
import type { GameProps } from '../registry';
import { BREAKER } from './config';
import { FLASH, layout, newFx, paint, point, tileOf, tiles, type Fx, type Tile } from './draw';
import { block, brokenCount, refit, serve, sizes, start, step, type Breaker } from './rules';

// Up, W, Left and A move one way; Down, S, Right and D the other: the same keys play sideways and upright.
const MOVE: Record<string, number> = {
  ArrowUp: -1,
  KeyW: -1,
  ArrowLeft: -1,
  KeyA: -1,
  ArrowDown: 1,
  KeyS: 1,
  ArrowRight: 1,
  KeyD: 1
};

/**
 * Poster breaker: a paddle and a ball against a wall of flat poster blocks that hides the person's name. Sideways on
 * the wide strip (paddle on the left), upright on a phone (paddle at the bottom). 10 points a block; 3 balls.
 */
export default function Breaker({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Breaker | null>(null);
  const fx = useRef<Fx>(newFx());
  const quake = useRef<Shake>({ time: 0, amp: 0 });
  // The poster fills of the last paint, for the particles of a broken block.
  const tileSet = useRef<Tile[]>([]);
  const held = useRef(new Map<string, number>());
  const serveNow = useRef(false);
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, name, t });
  latest.current = { onScore, onOver, name, t };

  /** The round's state, laid out on the current view: made on the first paint, refitted when the field changes shape. */
  const get = (view: View) => {
    // On a touch screen the buttons sit over the bottom of the strip: the field keeps above them (about 3.5rem).
    const cv = canvas.current;
    const touch = typeof matchMedia !== 'undefined' && matchMedia('(any-pointer: coarse)').matches;
    const l = layout(view, touch && cv?.clientWidth ? (56 * view.w) / cv.clientWidth : 0);
    // Sideways, the wall starts past the middle and half the result's width (about 130 CSS px), at any strip width.
    const clear = !l.upright && cv?.clientWidth ? view.w / 2 - l.ox + (130 * view.w) / cv.clientWidth : 0;
    const field = { len: l.len, wide: l.wide, clear };
    const g = game.current;
    if (!g) game.current = start(field);
    else if (
      Math.abs(g.field.len - field.len) > 0.5 ||
      Math.abs(g.field.wide - field.wide) > 0.5 ||
      Math.abs((g.field.clear ?? 0) - clear) > 0.5
    )
      refit(g, field);
    return { g: game.current!, l };
  };

  const end = (g: Breaker) => {
    // The paddle slides to the nearer side, out from under Play again.
    const half = sizes(g.field).half;
    g.paddle = g.paddle < g.field.wide / 2 ? half + 2 : g.field.wide - half - 2;
    const { t, name } = latest.current;
    const n = brokenCount(g);
    const line =
      n === BREAKER.blocks
        ? fill(t.games.blocks.done, { name, total: BREAKER.blocks })
        : fill(t.games.blocks.over, { name, n, total: BREAKER.blocks });
    setSaid(line);
    latest.current.onOver(line);
  };

  const view = useCanvasGame(
    canvas,
    running,
    (ctx, ink, v) => {
      const { g, l } = get(v);
      fx.current.shake = shakeOffset(quake.current);
      tileSet.current = tiles(ctx.canvas, ink);
      paint(ctx, ink, tileSet.current, g, fx.current, l, v, latest.current.name, g.over);
    },
    (dt) => {
      const { g, l } = get(view.current);
      if (g.over) return false;
      const f = fx.current;
      f.clock += dt;
      if (serveNow.current) serve(g);
      serveNow.current = false;
      let move = 0;
      for (const d of held.current.values()) move += d;
      const before = g.score;
      const across = g.ball.c;
      const go = step(g, dt, Math.sign(move));
      // Effects.
      f.trail.push({ a: g.ball.a, c: g.ball.c });
      if (f.trail.length > 6 || g.resting !== null) f.trail.shift();
      if (g.resting !== null) f.trail.length = 0;
      if (g.bounced) {
        f.ballSquash = 0.12;
        if (g.ball.a < g.field.len / 3) f.squash = 0.12;
      }
      const ink = tileSet.current;
      for (const h of g.hits) {
        const k = block(g.field, h.i, h.j);
        const p = point(l, (k.a0 + k.a1) / 2, (k.c0 + k.c1) / 2);
        burst(f.particles, p.x, p.y, ink[tileOf(h.i, h.j)]?.fill ?? 'currentColor', {
          n: 8,
          speed: 70 * l.u,
          life: 0.45
        });
        f.pops.push({ i: h.i, j: h.j, life: 0.25 });
        f.texts.push({ x: p.x, y: p.y, life: 0.6, text: '+10' });
        f.ballSquash = 0.12;
      }
      if (g.lost) {
        shake(quake.current, 3, 0.3);
        f.flash = FLASH;
        const b = point(l, 0, across);
        burst(f.particles, b.x, b.y, tileSet.current[0]?.fill ?? 'currentColor', { n: 10, speed: 60 * l.u, life: 0.5 });
        if (g.balls > 0) setSaid(fill(latest.current.t.games.blocks.lost, { n: g.balls }));
      }
      stepParticles(f.particles, dt, 140);
      stepShake(quake.current, dt);
      f.pops = f.pops.filter((p) => (p.life -= dt) > 0);
      f.texts = f.texts.filter((p) => (p.life -= dt) > 0);
      f.squash = Math.max(0, f.squash - dt);
      f.ballSquash = Math.max(0, f.ballSquash - dt);
      f.flash = Math.max(0, f.flash - dt);
      if (g.score !== before) latest.current.onScore(g.score);
      if (!go) {
        // The end frame stays still: no flash or trail left over.
        f.flash = 0;
        f.trail.length = 0;
        f.particles.length = 0;
        quake.current.time = 0;
        end(g);
      }
      return go;
    }
  );

  useEffect(() => {
    if (!running) held.current.clear();
  }, [running]);

  const key = (e: KeyboardEvent, down: boolean) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const d = MOVE[e.code];
    if (d === undefined && e.code !== 'Space') return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (d !== undefined) {
      if (down && running) held.current.set(e.code, d);
      else held.current.delete(e.code);
    } else if (down && running && !e.repeat) serveNow.current = true;
  };
  useGameKeys(canvas, key, () => held.current.clear());

  // Hold to move, tap to serve: buttons, not swipes (WCAG 2.5.7).
  const steps = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = steps.current;
    return () => list.forEach(clearTimeout);
  }, []);
  const hold = (id: string, d: number) => ({
    disabled: !running,
    onPointerDown: () => held.current.set(id, d),
    onPointerUp: () => held.current.delete(id),
    onPointerLeave: () => held.current.delete(id),
    onPointerCancel: () => held.current.delete(id),
    // Enter or Space on a focused button (a click with no pointer) moves a short step.
    onClick: (e: { detail: number }) => {
      if (e.detail !== 0) return;
      held.current.set(id, d);
      steps.current.push(setTimeout(() => held.current.delete(id), 150));
    }
  });
  const s = t.games.blocks;

  return (
    <div className="pf-game-play" data-pad-below="">
      <canvas
        ref={canvas}
        className="pf-game-canvas"
        width={W * SCALE}
        height={H * SCALE}
        tabIndex={0}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
      />
      <div className="pf-game-pad">
        {/* Upright, the moves sit left and Serve right, under the field. Sideways, all three sit right, over the
            wall's corner, so no button hides the paddle. */}
        <span data-wide="" />
        <span data-narrow="">
          <button type="button" className="pf-button" aria-label={s.left} {...hold('pad-left', -1)}>
            ◀
          </button>
          <button type="button" className="pf-button" aria-label={s.right} {...hold('pad-right', 1)}>
            ▶
          </button>
        </span>
        <span>
          <button type="button" className="pf-button" data-wide="" aria-label={s.up} {...hold('pad-up', -1)}>
            ▲
          </button>
          <button type="button" className="pf-button" data-wide="" aria-label={s.down} {...hold('pad-down', 1)}>
            ▼
          </button>
          <button
            type="button"
            className="pf-button"
            disabled={!running}
            onClick={() => {
              serveNow.current = true;
            }}
          >
            {s.serve}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
