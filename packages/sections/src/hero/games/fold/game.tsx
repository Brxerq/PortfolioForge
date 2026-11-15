'use client';
import { useEffect, useRef, useState } from 'react';
import { fill } from '../../../fill';
import { H, SCALE, useCanvasGame, W, type Ink, type View } from '../canvas';
import { useGameKeys } from '../keys';
import { burst, shake, shakeOffset, stepParticles, stepShake, type Shake } from '../pixels';
import type { GameProps } from '../registry';
import { newFx, paint, POP, scrollOf, type Fx } from './draw';
import { columns, FOLD, floor, planeX, refit, score, start, step, type Flight } from './rules';

const FLAP = new Set(['ArrowUp', 'KeyW', 'Space']);

/** A paper plane with tap-to-flap lift, gravity and gaps between newspaper clippings. */
export default function Plane({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flight = useRef<Flight | null>(null);
  const fx = useRef<Fx>(newFx());
  const quake = useRef<Shake>({ time: 0, amp: 0 });
  const pendingFlap = useRef(false);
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
      const before = score(f);
      const wasFloor = f.y >= floor(f);
      const go = step(f, dt, pendingFlap.current);
      pendingFlap.current = false;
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

  const flap = () => {
    if (running) pendingFlap.current = true;
  };
  useEffect(() => {
    if (!running) pendingFlap.current = false;
  }, [running]);
  useGameKeys(
    canvas,
    (e, down) => {
      if (!FLAP.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (down && !e.repeat) flap();
    },
    () => {
      pendingFlap.current = false;
    }
  );
  const s = t.games.fold;

  return (
    <div className="pf-game-play" data-pad-below="always">
      <canvas
        ref={canvas}
        className="pf-game-canvas"
        width={W * SCALE}
        height={H * SCALE}
        tabIndex={0}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
        onPointerDown={flap}
      />
      <div className="pf-game-pad">
        <span />
        <span>
          <button type="button" className="pf-button" disabled={!running} onClick={flap}>
            {s.up}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
