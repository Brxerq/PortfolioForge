'use client';
import { useEffect, useRef, useState } from 'react';
import { Board } from '../board';
import { fill } from '../../../fill';
import { useGameKeys } from '../keys';
import { tone } from '../sound';
import { TouchPad } from '../touch';
import type { GameProps } from '../registry';
import { ART } from './art';
import { H, MATCH, OPPONENT_NAME, W } from './config';
import { SCALE, beach, draw } from './draw';
import { demo as autoplay, newMatch, step, type Input } from './rules';

type Action = 'left' | 'right' | 'jump' | 'hit' | 'set';
const DEFAULT_KEYS: Record<Action, string> = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', hit: 'Space', set: 'KeyS' };
// The arrows always work too, so a bad key choice never locks the player out.
const ARROWS: Partial<Record<Action, string>> = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  set: 'ArrowDown'
};
const ACTIONS = Object.keys(DEFAULT_KEYS) as Action[];
// A hit pressed mid-swing waits briefly instead of being dropped.
const HIT_BUFFER = 0.15;
// A finger hits with a second tap inside this many ms; a lift would hit each time the thumb leaves the screen.
const DOUBLE_TAP = 300;
type Images = Record<keyof typeof ART, HTMLImageElement>;

const touchSound = (spike: boolean) => tone(spike ? 520 : 400, spike ? 180 : 260, 0, 0.08, 0.22);
// The person's point goes up two notes; a point against goes down.
const pointSound = (yours: boolean) => {
  tone(yours ? 523 : 392, yours ? 523 : 392, 0, 0.14, 0.2);
  tone(yours ? 784 : 262, yours ? 784 : 262, 0.12, 0.3, 0.2);
};

/**
 * Beach volleyball, one on one against the computer. A ball that lands on your side is a point for the other
 * player; the first to the target wins. Drawn at 240 by 120 pixels and scaled up. The score is the person's points.
 * In the demo the computer plays both sides, a match after a match, at 30 frames a second.
 */
export default function Volleyball({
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
  const s = useRef(demo ? newMatch() : newMatch(length, level));
  // Held key codes and touch buttons, a jump and a dive to make, a buffered hit and whether it is a set.
  const input = useRef({ held: new Set<string>(), jump: false, dive: false, hit: 0, set: false });
  // A press on the court: the player runs under it, and jumps when it is well above the head.
  const finger = useRef<{ id: number; x: number; y: number } | null>(null);
  const lastTap = useRef(-Infinity);
  const [board, setBoard] = useState({ score: 0, cpu: 0 });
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
    let painted = 0;
    let acc = 0;
    const tick = (now: number) => {
      const g = s.current;
      const k = input.current;
      acc += Math.min(MATCH.maxFrame, Math.max(0, (now - last) / 1000));
      last = now;
      const before = { score: g.score, cpu: g.cpu };
      while (acc >= MATCH.step && !g.over) {
        acc -= MATCH.step;
        if (demo) {
          step(g, autoplay(g));
          continue;
        }
        const move: Input = {
          x: Number(down('right')) - Number(down('left')),
          jump: k.jump || down('jump'),
          dive: k.dive,
          hit: k.hit > 0,
          set: k.set || down('set')
        };
        k.hit -= MATCH.step;
        const f = finger.current;
        if (f && !k.held.size) {
          const dx = f.x - g.p.x;
          move.x = Math.abs(dx) > 3 ? Math.sign(dx) : 0;
          move.jump = f.y < g.p.y - 30;
        }
        k.jump = k.dive = false;
        step(g, move);
        // The buffered hit is spent once the swing starts.
        if (g.p.swing >= 0 && g.p.swing <= MATCH.step) k.hit = 0;
        if (g.impact.age === 0) touchSound(g.impact.spike);
      }
      // A finished demo starts the next match.
      if (demo && g.over) Object.assign(g, newMatch());
      // The demo paints at 30 fps, half the main-thread cost; a match paints every frame.
      if (!demo || now - painted >= 30) {
        painted = now;
        paint();
      }
      setBoard((b) => (b.score === g.score && b.cpu === g.cpu ? b : { score: g.score, cpu: g.cpu }));
      if (demo) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const { t: words, name: who } = latest.current;
      if (g.score !== before.score || g.cpu !== before.cpu) {
        pointSound(g.score > before.score);
        latest.current.onScore(g.score);
        setSaid(fill(words.point, { name: who, score: g.score, other: OPPONENT_NAME, cpu: g.cpu }));
      }
      if (g.over) {
        const winner = g.score > g.cpu ? who : OPPONENT_NAME;
        setSaid(fill(words.matchOver, { winner, score: g.score, cpu: g.cpu }));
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
      finger.current = null;
    };
  }, [running, demo]);

  // The set is stored with the buffered hit: a short tap on S must not turn into a normal hit.
  const swing = (set: boolean) => {
    input.current.hit = HIT_BUFFER;
    input.current.set = set;
  };
  // S while running dives. S standing still is a set, and so is Space with S held.
  const setOrDive = () => {
    if (down('left') || down('right')) input.current.dive = true;
    else swing(true);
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
    if (actions.includes('hit')) swing(false);
    if (actions.includes('set')) setOrDive();
  };
  useGameKeys(canvas, key, () => input.current.held.clear());

  // The court itself, as in the app: the player follows the pointer; a mouse hits on release, a finger on a double tap.
  const at = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { id: e.pointerId, x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const pointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!running || demo || finger.current || e.button !== 0) return;
    if (e.pointerType === 'touch') {
      const double = e.timeStamp - lastTap.current < DOUBLE_TAP;
      if (double) swing(false);
      lastTap.current = double ? -Infinity : e.timeStamp;
    }
    finger.current = at(e);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const pointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (finger.current?.id === e.pointerId) finger.current = at(e);
  };
  const pointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (finger.current?.id !== e.pointerId) return;
    if (e.type === 'pointerup' && e.pointerType !== 'touch') swing(false);
    finger.current = null;
  };
  const pad = (a: Action) => ({
    down: () => {
      if (a === 'jump') input.current.jump = true;
      else if (a === 'hit') swing(false);
      else if (a === 'set') setOrDive();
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
        middle={fill(t.firstTo, { n: s.current.target })}
        otherScore={String(board.cpu)}
        other={OPPONENT_NAME}
        timeLeft={t.timeLeft}
      />
      {/* Touch screens only: the left thumb runs, the right one sets (a dive while running), jumps and hits. */}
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
              { name: t.setDive, label: t.set, icon: 'set', ...pad('set') },
              { name: t.jump, label: t.jump, icon: 'jump', ...pad('jump') },
              { name: t.hit, label: t.hit, icon: 'hit', ...pad('hit') }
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
