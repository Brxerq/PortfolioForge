'use client';
import { useEffect, useRef, useState } from 'react';
import { Board } from '../board';
import { fill } from '../../../fill';
import { useGameKeys } from '../keys';
import { tone } from '../sound';
import { TouchPad } from '../touch';
import { clock, type GameProps } from '../registry';
import { H, MATCH, OPPONENT_NAME, W } from './config';
import { SCALE, draw, stadium } from './draw';
import { PLAYERS } from './players';
import { demo as autoplay, kickoff, step, type Input } from './rules';

type Action = 'left' | 'right' | 'jump' | 'kick' | 'chip';
const DEFAULT_KEYS: Record<Action, string> = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', kick: 'Space', chip: 'KeyS' };
// The arrows always work too, so a bad key choice never locks the player out.
const ARROWS: Partial<Record<Action, string>> = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  chip: 'ArrowDown'
};
const ACTIONS = Object.keys(DEFAULT_KEYS) as Action[];
// A kick pressed mid-swing waits briefly instead of being dropped.
const KICK_BUFFER = 0.15;
// Touch on the pitch: hold a side to run, swipe up to jump, swipe down to chip, tap to kick. CSS px and ms.
const SWIPE = 24,
  TAP_MOVE = 12,
  TAP_TIME = 250;

// Small speakers play almost nothing below 200 Hz, so the thud starts above that.
const impactSound = () => tone(330, 110, 0, 0.1, 0.25);
// The person's goal goes up two notes; a goal against goes down.
const goalSound = (yours: boolean) => {
  tone(yours ? 523 : 392, yours ? 523 : 392, 0, 0.14, 0.2);
  tone(yours ? 784 : 262, yours ? 784 : 262, 0.12, 0.3, 0.2);
};

/**
 * Pixel football, one on one against the computer. Score more goals before the clock runs out; level at full
 * time goes to golden goal. The pitch is drawn at 240 by 120 pixels and scaled up. The score is the person's goals.
 * In the demo the computer plays both sides, a match after a match, at 30 frames a second.
 */
export default function Football({
  running,
  onScore,
  onOver,
  label,
  helpId,
  name,
  t,
  level,
  length,
  demo,
  keys
}: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef(demo ? kickoff() : Object.assign(kickoff(), { time: length ?? MATCH.duration, level: level ?? 1 }));
  // Held key codes and touch buttons, a jump to make, a buffered kick and whether it is a chip.
  const input = useRef({ held: new Set<string>(), jump: false, kick: 0, chip: false });
  // A mouse press runs to the pointer; each finger on the pitch runs to its side while held.
  const target = useRef<{ id: number; x: number; y: number } | null>(null);
  const fingers = useRef(new Map<number, { x: number; y: number; t: number; side: number; used: boolean }>());
  const [board, setBoard] = useState({ score: 0, cpu: 0, time: Math.ceil(s.current.time), golden: false });
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, name, t, keys });
  latest.current = { onScore, onOver, name, t, keys };
  const codes = (a: Action) => [latest.current.keys?.[a] ?? DEFAULT_KEYS[a], ARROWS[a] ?? ''];
  const down = (a: Action) => codes(a).some((c) => input.current.held.has(c)) || input.current.held.has(`pad-${a}`);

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
    let painted = 0;
    let acc = 0;
    const tick = (now: number) => {
      const g = s.current;
      const k = input.current;
      acc += Math.min(MATCH.maxFrame, Math.max(0, (now - last) / 1000));
      last = now;
      const before = { score: g.score, cpu: g.cpu, golden: g.golden };
      while (acc >= MATCH.step && !g.over) {
        acc -= MATCH.step;
        if (demo) {
          const auto = autoplay(g);
          step(g, auto, MATCH.step, auto.sharp);
          continue;
        }
        const move: Input = {
          x: Number(down('right')) - Number(down('left')),
          jump: k.jump,
          kick: k.kick > 0,
          // The chip key alone is a chip kick. Kick with the chip key held is one too.
          chip: k.chip || down('chip')
        };
        const pointer = target.current;
        if (fingers.current.size && !move.x) fingers.current.forEach((f) => (move.x = f.side));
        else if (pointer && !move.x) {
          const dx = pointer.x - g.p.x;
          move.x = Math.abs(dx) > 3 ? Math.sign(dx) : 0;
          move.jump ||= pointer.y < g.p.y - 30;
        }
        k.jump = false;
        k.kick -= MATCH.step;
        step(g, move);
        if (g.p.kick >= 0 && g.p.kick <= MATCH.step) k.kick = 0;
        if (g.impact.age === 0 && g.goal === 0) impactSound();
      }
      // A finished demo starts the next match.
      if (demo && g.over) Object.assign(g, kickoff());
      // The demo paints at 30 fps, half the main-thread cost; a match paints every frame.
      if (!demo || now - painted >= 30) {
        painted = now;
        paint();
      }
      const time = Math.ceil(g.time);
      setBoard((b) =>
        b.score === g.score && b.cpu === g.cpu && b.time === time && b.golden === g.golden
          ? b
          : { score: g.score, cpu: g.cpu, time, golden: g.golden }
      );
      if (demo) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const { t: words, name: who } = latest.current;
      if (g.golden && !before.golden) setSaid(words.goldenGoal);
      if (g.score !== before.score || g.cpu !== before.cpu) {
        goalSound(g.score > before.score);
        latest.current.onScore(g.score);
        setSaid(fill(words.goal, { name: who, score: g.score, other: OPPONENT_NAME, cpu: g.cpu }));
      }
      if (g.over) {
        const winner = g.score > g.cpu ? who : OPPONENT_NAME;
        setSaid(fill(words.fullTime, { winner, score: g.score, cpu: g.cpu }));
        latest.current.onOver(fill(words.wins, { winner, score: g.score, cpu: g.cpu }));
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      input.current.held.clear();
      fingers.current.clear();
      target.current = null;
    };
  }, [running, demo]);

  const kick = (chip: boolean) => {
    input.current.kick = KICK_BUFFER;
    input.current.chip = chip;
  };
  const key = (e: KeyboardEvent, isDown: boolean) => {
    if (demo || e.ctrlKey || e.metaKey || e.altKey) return;
    const actions = ACTIONS.filter((a) => codes(a).includes(e.code));
    if (!actions.length) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (!isDown) {
      input.current.held.delete(e.code);
      return;
    }
    if (!running || e.repeat) return;
    input.current.held.add(e.code);
    if (actions.includes('jump')) input.current.jump = true;
    if (actions.includes('kick')) kick(false);
    if (actions.includes('chip')) kick(true);
  };
  useGameKeys(canvas, key, () => input.current.held.clear());

  // The pitch itself, as in the app: a mouse runs to the press and kicks on release; a finger runs to its side.
  const at = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { id: e.pointerId, x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const pointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!running || demo || e.button !== 0) return;
    if (e.pointerType === 'touch') {
      const r = e.currentTarget.getBoundingClientRect();
      fingers.current.delete(e.pointerId);
      fingers.current.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        side: e.clientX < r.left + r.width / 2 ? -1 : 1,
        used: false
      });
    } else if (target.current) return;
    else target.current = at(e);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const pointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const f = fingers.current.get(e.pointerId);
    if (f && !f.used) {
      const dy = e.clientY - f.y;
      if (dy < -SWIPE) {
        input.current.jump = true;
        f.used = true;
      } else if (dy > SWIPE) {
        kick(true);
        f.used = true;
      }
    } else if (target.current?.id === e.pointerId) target.current = at(e);
  };
  const pointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const f = fingers.current.get(e.pointerId);
    if (f) {
      fingers.current.delete(e.pointerId);
      const tap = e.timeStamp - f.t < TAP_TIME && Math.hypot(e.clientX - f.x, e.clientY - f.y) < TAP_MOVE;
      if (e.type === 'pointerup' && !f.used && tap) kick(false);
      return;
    }
    if (target.current?.id !== e.pointerId) return;
    if (e.type === 'pointerup' && e.pointerType !== 'touch') kick(false);
    target.current = null;
  };
  const pad = (a: Action) => ({
    down: () => {
      if (a === 'jump') input.current.jump = true;
      else if (a === 'kick' || a === 'chip') kick(a === 'chip');
      input.current.held.add(`pad-${a}`);
    },
    up: () => input.current.held.delete(`pad-${a}`)
  });

  return (
    <div className="pf-game-play">
      <canvas
        ref={canvas}
        className="pf-game-canvas pf-game-pixel"
        width={W * SCALE}
        height={H * SCALE}
        tabIndex={demo ? -1 : 0}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onLostPointerCapture={pointerUp}
      />
      <Board
        name={name}
        score={String(board.score)}
        middle={board.golden ? t.goldenGoal : clock(board.time)}
        otherScore={String(board.cpu)}
        other={OPPONENT_NAME}
        timeLeft={t.timeLeft}
        low={!board.golden && board.time < 10 && !demo}
        golden={board.golden}
        timer={!board.golden}
      />
      {/* Touch screens only: the left thumb runs, the right one jumps, chips and kicks (WCAG 2.5.7: buttons, not swipes). */}
      {!demo && (
        <div className="pf-game-pad">
          <TouchPad
            on={running}
            buttons={[
              { name: t.runLeft, icon: 'left', ...pad('left') },
              { name: t.runRight, icon: 'right', ...pad('right') }
            ]}
          />
          <TouchPad
            on={running}
            cluster
            buttons={[
              { name: t.chip, label: t.chip, icon: 'chip', ...pad('chip') },
              { name: t.jump, label: t.jump, icon: 'jump', ...pad('jump') },
              { name: t.kick, label: t.kick, icon: 'kick', ...pad('kick') }
            ]}
          />
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
