'use client';
import { useEffect, useRef, useState } from 'react';
import { Board } from '../board';
import { fill } from '../../../fill';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { ART } from './art';
import { H, MATCH, OPPONENT_NAME, W } from './config';
import { SCALE, beach, draw } from './draw';
import { newMatch, step, type Input } from './rules';

type Action = 'left' | 'right' | 'jump' | 'hit' | 'set' | 'dive';
const KEYS: Record<string, Action> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'hit',
  ArrowDown: 'set',
  KeyS: 'set'
};
// A hit pressed mid-swing waits briefly instead of being dropped.
const HIT_BUFFER = 0.15;
type Images = Record<keyof typeof ART, HTMLImageElement>;

/**
 * Beach volleyball, one on one against the computer. A ball that lands on your side is a point for the other
 * player; the first to the target wins. Drawn at 240 by 120 pixels and scaled up. The score is the person's points.
 */
export default function Volleyball({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef(newMatch());
  const input = useRef({ held: new Set<Action>(), jump: false, dive: false, hit: 0, set: false });
  const [board, setBoard] = useState({ score: 0, cpu: 0 });
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, name, t });
  latest.current = { onScore, onOver, name, t };

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext('2d');
    const backdrop = document.createElement('canvas');
    backdrop.width = cv.width;
    backdrop.height = cv.height;
    const bg = backdrop.getContext('2d');
    if (!ctx || !bg) return;
    const html = document.documentElement;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const images = {} as Images;
    const loaded = new Set<keyof Images>();
    const paint = () =>
      draw(ctx, s.current, backdrop, loaded.has('players') && loaded.has('props') ? images : null, still.matches);
    // The day beach in light mode, the dusk beach in dark mode.
    let night: boolean | undefined;
    const sync = (redraw = false) => {
      const dark = html.classList.contains('dark');
      if (dark === night && !redraw) return;
      night = dark;
      const scene = dark ? 'dusk' : 'day';
      beach(bg, loaded.has(scene) ? images[scene] : null, dark);
      paint();
    };
    for (const key of Object.keys(ART) as (keyof Images)[]) {
      const image = new Image();
      image.onload = () => {
        loaded.add(key);
        sync(true);
      };
      image.src = ART[key];
      images[key] = image;
    }
    const watch = new MutationObserver(() => sync());
    watch.observe(html, { attributes: true, attributeFilter: ['class'] });
    sync(true);
    if (!running) return () => watch.disconnect();

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (t: number) => {
      const g = s.current;
      const k = input.current;
      acc += Math.min(MATCH.maxFrame, Math.max(0, (t - last) / 1000));
      last = t;
      const before = { score: g.score, cpu: g.cpu };
      while (acc >= MATCH.step && !g.over) {
        acc -= MATCH.step;
        const move: Input = {
          x: Number(k.held.has('right')) - Number(k.held.has('left')),
          jump: k.jump || k.held.has('jump'),
          dive: k.dive,
          hit: k.hit > 0,
          set: k.set || k.held.has('set')
        };
        k.jump = k.dive = false;
        k.hit -= MATCH.step;
        step(g, move);
      }
      paint();
      if (g.score !== before.score || g.cpu !== before.cpu) {
        setBoard({ score: g.score, cpu: g.cpu });
        latest.current.onScore(g.score);
        setSaid(
          fill(latest.current.t.point, { name: latest.current.name, score: g.score, other: OPPONENT_NAME, cpu: g.cpu })
        );
      }
      if (g.over) {
        const won = g.score > g.cpu;
        const winner = won ? latest.current.name : OPPONENT_NAME;
        setSaid(fill(latest.current.t.matchOver, { winner, score: g.score, cpu: g.cpu }));
        latest.current.onOver(fill(latest.current.t.wins, { winner, score: g.score, cpu: g.cpu }));
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      input.current.held.clear();
    };
  }, [running]);

  const press = (a: Action) => {
    const k = input.current;
    if (a === 'jump') k.jump = true;
    else if (a === 'dive') k.dive = true;
    else if (a === 'hit' || a === 'set') {
      k.hit = HIT_BUFFER;
      k.set = a === 'set';
    } else k.held.add(a);
  };
  const release = (a: Action) => input.current.held.delete(a);
  const key = (e: KeyboardEvent, down: boolean) => {
    const a = KEYS[e.code];
    if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (!down) return void release(a);
    if (!running || e.repeat) return;
    // The set key while running is a dive.
    const k = input.current.held;
    press(a === 'set' && (k.has('left') || k.has('right')) ? 'dive' : a);
  };
  useGameKeys(canvas, key, () => input.current.held.clear());
  // A step still running when the game goes away is dropped.
  const steps = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = steps.current;
    return () => list.forEach(clearTimeout);
  }, []);
  // Hold to run, tap the others: buttons, not swipes (WCAG 2.5.7).
  const hold = (a: Action) => ({
    onPointerDown: () => press(a),
    onPointerUp: () => release(a),
    onPointerLeave: () => release(a),
    onPointerCancel: () => release(a),
    // Enter or Space on a focused button (a click with no pointer) runs a short step.
    onClick: (e: { detail: number }) => {
      if (e.detail !== 0) return;
      press(a);
      steps.current.push(setTimeout(() => release(a), 150));
    }
  });
  const tap = (a: Action) => ({ onClick: () => press(a) });

  return (
    <div className="pf-game-play">
      <canvas
        ref={canvas}
        className="pf-game-canvas pf-game-pixel"
        width={W * SCALE}
        height={H * SCALE}
        tabIndex={0}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
      />
      <Board
        name={name}
        score={String(board.score)}
        middle={fill(t.firstTo, { n: MATCH.target })}
        otherScore={String(board.cpu)}
        other={OPPONENT_NAME}
        timeLeft={t.timeLeft}
      />
      {/* The arrows end in U+FE0E: drawn as text, not as a colour emoji (Windows does that to ◀ and ▶). */}
      <div className="pf-game-pad">
        <span>
          <button type="button" className="pf-button" aria-label={t.runLeft} disabled={!running} {...hold('left')}>
            {'◀︎'}
          </button>
          <button type="button" className="pf-button" aria-label={t.runRight} disabled={!running} {...hold('right')}>
            {'▶︎'}
          </button>
        </span>
        <span>
          <button type="button" className="pf-button" disabled={!running} {...tap('jump')}>
            {t.jump}
          </button>
          <button type="button" className="pf-button" disabled={!running} {...tap('dive')}>
            {t.dive}
          </button>
          <button type="button" className="pf-button" disabled={!running} {...tap('set')}>
            {t.set}
          </button>
          <button type="button" className="pf-button" disabled={!running} {...tap('hit')}>
            {t.hit}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
