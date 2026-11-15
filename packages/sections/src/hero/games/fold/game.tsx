'use client';
import { useEffect, useRef, useState } from 'react';
import { fill } from '../../../fill';
import { H, SCALE, useCanvasGame, W, type Ink, type View } from '../canvas';
import { useGameKeys } from '../keys';
import { burst, shake, shakeOffset, stepParticles, stepShake, type Shake } from '../pixels';
import type { GameProps } from '../registry';
import { newFx, paint, POP, scrollOf, type Fx } from './draw';
import { columns, FOLD, floor, planeX, refit, score, start, step, type Flight } from './rules';

const PITCH: Record<string, number> = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 };

/**
 * Paper plane: a sheet folds into a plane and glides over a newspaper page. Hold Up to climb and Down to dive;
 * dodge ink blots, stamps and headline blocks, pick up paper clips (counted on their own). The score is the
 * columns flown; 3 planes.
 */
export default function Plane({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flight = useRef<Flight | null>(null);
  const fx = useRef<Fx>(newFx());
  const quake = useRef<Shake>({ time: 0, amp: 0 });
  const held = useRef(new Map<string, number>());
  const ink = useRef<Ink | null>(null);
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, name, t });
  latest.current = { onScore, onOver, name, t };

  /** The flight on the current view: made on the first paint, refitted when the field changes size. */
  const get = (v: View) => {
    const area = { w: v.w, h: v.h, top: v.top };
    const f = flight.current;
    if (!f) flight.current = start(area);
    else if (Math.abs(f.area.w - v.w) > 0.5 || Math.abs(f.area.h - v.h) > 0.5 || Math.abs(f.area.top - v.top) > 0.5)
      refit(f, area);
    return flight.current!;
  };

  const view = useCanvasGame(
    canvas,
    running,
    (ctx, i, v) => {
      ink.current = i;
      fx.current.shake = shakeOffset(quake.current);
      paint(ctx, i, get(v), fx.current, v);
    },
    (dt) => {
      const f = get(view.current);
      if (f.over) return false;
      const e = fx.current;
      const colours = ink.current;
      e.clock += dt;
      let pitch = 0;
      for (const d of held.current.values()) pitch += d;
      const before = score(f);
      const wasFloor = f.y >= floor(f);
      const go = step(f, dt, Math.sign(pitch));
      const px = planeX(f);
      const k = f.k;
      // The sheet is folded: a puff of paper bits.
      if (!e.folded && f.time >= FOLD.fold) {
        e.folded = true;
        if (colours) burst(e.particles, px, f.y, colours.muted, { n: 8, speed: 40, life: 0.4 });
      }
      // Touching down on the fold line: a little dust.
      if (!wasFloor && f.y >= floor(f) && colours)
        burst(e.particles, px - 4 * k, f.y + 4 * k, colours.muted, { n: 5, speed: 25, life: 0.3 });
      e.trail.push({ at: scrollOf(f), y: f.y });
      if (e.trail.length > 28) e.trail.shift();
      // Speed lines: more of them the faster the page runs.
      if (Math.random() < (f.speed / FOLD.maxSpeed) * 0.35)
        e.lines.push({
          x: view.current.w,
          y: f.area.top + Math.random() * (f.area.h - f.area.top),
          len: 10 + Math.random() * 24
        });
      for (const l of e.lines) l.x -= f.speed * k * 2.2 * dt;
      e.lines = e.lines.filter((l) => l.x + l.len > 0);
      for (const p of e.popped) p.t.x -= f.speed * k * dt;
      e.popped = e.popped.filter((p) => (p.life -= dt) > 0);
      if (f.hit) e.popped.push({ t: f.hit, life: POP });
      if (f.hit && colours) {
        burst(e.particles, px, f.y, colours.fg, { n: 10, speed: 70, life: 0.5 });
        shake(quake.current, 2, 0.2);
        e.flash = 0.25;
        if (f.lives > 0) setSaid(fill(latest.current.t.games.fold.hit, { n: f.lives }));
      }
      if (f.picked && colours) {
        burst(e.particles, f.picked.x, f.picked.y, colours.accent, { n: 8, speed: 55, life: 0.45 });
        // Above the plane, which has just flown into the clip.
        e.texts.push({ x: f.picked.x, y: f.picked.y - 22 * k, life: 0.7, text: '+1' });
      }
      stepParticles(e.particles, dt, 90);
      stepShake(quake.current, dt);
      e.texts = e.texts.filter((p) => (p.life -= dt) > 0);
      e.flash = Math.max(0, e.flash - dt);
      const now = score(f);
      if (now !== before) latest.current.onScore(now);
      if (!go) {
        // The crash: the plane crumples, paper bits and ink fly, and the last frame holds them mid-air.
        e.flash = 0;
        e.particles.length = 0;
        quake.current.time = 0;
        e.texts.length = 0;
        if (colours) {
          burst(e.particles, px, f.y, colours.fg, { n: 14, speed: 80, life: 0.8 });
          burst(e.particles, px, f.y, colours.muted, { n: 10, speed: 55, life: 0.8 });
          stepParticles(e.particles, 0.18, 90);
        }
        const { t, name } = latest.current;
        const n = columns(f);
        const line = fill(n === 1 ? t.games.fold.overOne : t.games.fold.over, { name, n });
        setSaid(line);
        latest.current.onOver(line);
      }
      return go;
    }
  );

  useEffect(() => {
    if (!running) held.current.clear();
  }, [running]);

  const key = (e: KeyboardEvent, down: boolean) => {
    const d = PITCH[e.code];
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Space plays nothing here, but it would scroll the game away and pause it.
    if (e.code === 'Space') e.preventDefault();
    if (d === undefined) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (down && running) held.current.set(e.code, d);
    else held.current.delete(e.code);
  };
  useGameKeys(canvas, key, () => held.current.clear());

  // Hold to climb or dive: buttons, not swipes (WCAG 2.5.7).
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
    // Enter or Space on a focused button (a click with no pointer) holds for a moment.
    onClick: (e: { detail: number }) => {
      if (e.detail !== 0) return;
      held.current.set(id, d);
      steps.current.push(setTimeout(() => held.current.delete(id), 250));
    }
  });
  const s = t.games.fold;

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
        <span />
        <span data-column="">
          <button type="button" className="pf-button" {...hold('pad-up', -1)}>
            {s.up}
          </button>
          <button type="button" className="pf-button" {...hold('pad-down', 1)}>
            {s.down}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
