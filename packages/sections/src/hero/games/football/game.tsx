'use client';
import { useEffect, useRef, useState } from 'react';
import { Board } from '../board';
import { fill } from '../../../fill';
import { useGameKeys } from '../keys';
import { clock, type GameProps } from '../registry';
import { H, MATCH, OPPONENT_NAME, W } from './config';
import { SCALE, draw, stadium } from './draw';
import { PLAYERS } from './players';
import { kickoff, step, type Input } from './rules';

type Action = 'left' | 'right' | 'jump' | 'kick' | 'chip';
const KEYS: Record<string, Action> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'kick',
  ArrowDown: 'chip',
  KeyS: 'chip'
};
// A kick pressed mid-swing waits briefly instead of being dropped.
const KICK_BUFFER = 0.15;

/**
 * Pixel football, one on one against the computer. Score more goals before the clock runs out; level at full
 * time goes to golden goal. The pitch is drawn at 240 by 120 pixels and scaled up. The score is the person's goals.
 */
export default function Football({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef(kickoff());
  const input = useRef({ held: new Set<Action>(), jump: false, kick: 0, chip: false });
  const [board, setBoard] = useState({ score: 0, cpu: 0, time: MATCH.duration, golden: false });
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
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    // Simple drawn players until the sprite sheet has loaded.
    let atlas: HTMLImageElement | null = null;
    const paint = () => draw(ctx, s.current, backdrop, atlas, reduced.matches);
    const image = new Image();
    image.onload = () => {
      atlas = image;
      paint();
    };
    image.src = PLAYERS;
    // Day or night stadium, following the page's colour mode.
    let night: boolean | undefined;
    const sync = () => {
      const dark = html.classList.contains('dark');
      if (dark === night) return;
      night = dark;
      stadium(bg, dark);
      paint();
    };
    const watch = new MutationObserver(sync);
    watch.observe(html, { attributes: true, attributeFilter: ['class'] });
    sync();
    paint();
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
          jump: k.jump,
          kick: k.kick > 0,
          chip: k.chip || k.held.has('chip')
        };
        k.jump = false;
        k.kick -= MATCH.step;
        step(g, move);
        if (g.p.kick >= 0 && g.p.kick <= MATCH.step) k.kick = 0;
      }
      paint();
      const time = Math.ceil(g.time);
      setBoard((b) =>
        b.score === g.score && b.cpu === g.cpu && b.time === time && b.golden === g.golden
          ? b
          : { score: g.score, cpu: g.cpu, time, golden: g.golden }
      );
      if (g.score !== before.score || g.cpu !== before.cpu) {
        latest.current.onScore(g.score);
        setSaid(
          fill(latest.current.t.goal, { name: latest.current.name, score: g.score, other: OPPONENT_NAME, cpu: g.cpu })
        );
      }
      if (g.over) {
        const won = g.score > g.cpu;
        const winner = won ? latest.current.name : OPPONENT_NAME;
        setSaid(fill(latest.current.t.fullTime, { winner, score: g.score, cpu: g.cpu }));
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
    else if (a === 'kick' || a === 'chip') {
      k.kick = KICK_BUFFER;
      k.chip = a === 'chip';
    } else k.held.add(a);
  };
  const release = (a: Action) => input.current.held.delete(a);
  const key = (e: KeyboardEvent, down: boolean) => {
    const a = KEYS[e.code];
    if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (!down) release(a);
    else if (running && !e.repeat) press(a);
  };
  useGameKeys(canvas, key, () => input.current.held.clear());
  // A step still running when the game goes away is dropped.
  const steps = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = steps.current;
    return () => list.forEach(clearTimeout);
  }, []);
  // Hold to run, tap to jump, kick or chip: buttons, not swipes (WCAG 2.5.7).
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
        middle={board.golden ? t.goldenGoal : clock(board.time)}
        otherScore={String(board.cpu)}
        other={OPPONENT_NAME}
        timeLeft={t.timeLeft}
        low={!board.golden && board.time < 10}
        timer={!board.golden}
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
          <button type="button" className="pf-button" disabled={!running} {...tap('chip')}>
            {t.chip}
          </button>
          <button type="button" className="pf-button" disabled={!running} {...tap('kick')}>
            {t.kick}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
