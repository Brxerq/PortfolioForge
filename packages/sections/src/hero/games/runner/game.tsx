'use client';
import { useEffect, useRef, useState } from 'react';
import { fill } from '../../../fill';
import { H, SCALE, useCanvasGame, W, type Ink } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { fx, paint, react } from './draw';
import { layout } from './scene';
import { metres, start, step } from './rules';

type Action = 'jump' | 'slide';
const KEYS: Record<string, Action> = {
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide'
};

/**
 * Pixel runner: Dot runs along a terminal floor. Jump the bugs and error posts, slide under the drones, pick up the
 * bytes. Three hearts; the score is the metres run (in tens) and 10 a byte.
 */
export default function Runner({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const r = useRef(start());
  const f = useRef(fx());
  const ink = useRef<Ink | null>(null);
  const input = useRef({ jump: false, hold: false, slide: false });
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, name, t });
  latest.current = { onScore, onOver, name, t };

  const view = useCanvasGame(
    canvas,
    running,
    (ctx, i, v) => {
      ink.current = i;
      paint(ctx, i, r.current, f.current, v, !running);
    },
    (dt) => {
      const g = r.current;
      // New things come in just past the right edge of this field.
      if (g.t === 0) g.ahead = layout(view.current).ahead;
      const k = input.current;
      const before = { score: g.score, lives: g.lives };
      const on = step(g, k, dt);
      k.jump = false;
      react(f.current, g, ink.current, dt);
      const { onScore, onOver, name, t } = latest.current;
      if (g.score !== before.score) onScore(g.score);
      if (g.lives < before.lives) setSaid(fill(t.games.runner.hit, { n: g.lives }));
      if (!on) onOver(fill(t.games.runner.over, { name, n: metres(g) }));
      return on;
    }
  );

  const press = (a: Action) => {
    if (!running) return;
    if (a === 'jump') input.current = { ...input.current, jump: true, hold: true };
    else input.current.slide = true;
  };
  const release = (a: Action) => {
    if (a === 'jump') input.current.hold = false;
    else input.current.slide = false;
  };
  const letGo = () => (input.current = { jump: false, hold: false, slide: false });
  useEffect(() => {
    if (!running) letGo();
  }, [running]);
  useGameKeys(
    canvas,
    (e, down) => {
      const a = KEYS[e.code];
      if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
      // A game key never scrolls the page (that would scroll the game away and pause it), also while paused.
      e.preventDefault();
      if (!down) release(a);
      else if (!e.repeat) press(a);
    },
    letGo
  );
  // A step still running when the game goes away is dropped.
  const later = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = later.current;
    return () => list.forEach(clearTimeout);
  }, []);
  // Buttons, not swipes (WCAG 2.5.7): hold Slide, tap Jump (held longer, it jumps higher).
  const hold = (a: Action) => ({
    onPointerDown: () => press(a),
    onPointerUp: () => release(a),
    onPointerLeave: () => release(a),
    onPointerCancel: () => release(a),
    // Enter or Space on a focused button (a click with no pointer): a full jump, or a short slide.
    onClick: (e: { detail: number }) => {
      if (e.detail !== 0) return;
      press(a);
      later.current.push(setTimeout(() => release(a), a === 'jump' ? 250 : 500));
    }
  });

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
        onPointerDown={() => press('jump')}
        onPointerUp={() => release('jump')}
        onPointerLeave={() => release('jump')}
        onPointerCancel={() => release('jump')}
      />
      <div className="pf-game-pad">
        <span>
          <button type="button" className="pf-button" disabled={!running} {...hold('slide')}>
            {t.games.runner.slide}
          </button>
        </span>
        <span>
          <button type="button" className="pf-button" disabled={!running} {...hold('jump')}>
            {t.jump}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
