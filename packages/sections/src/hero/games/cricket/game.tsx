'use client';
import { useEffect, useRef, useState } from 'react';
import { Board } from '../board';
import { useGameKeys } from '../keys';
import { tone } from '../sound';
import { TouchPad } from '../touch';
import type { GameStrings } from '@portfolioforge/themes';
import { fill } from '../../../fill';
import type { GameProps } from '../registry';
import { ART } from './art';
import { CONTROLS, H, MATCH, W } from './config';
import { SCALE, draw, stadium } from './draw';
import { aimStep, ballsLeft, demo as autoplay, newMatch, step, won, type Aim, type State } from './rules';

const GAME_KEYS = [CONTROLS.swing, ...CONTROLS.loft, ...CONTROLS.left, ...CONTROLS.straight, ...CONTROLS.right];
const seed = () => Math.floor(Math.random() * 2 ** 31);
type Images = Record<keyof typeof ART, HTMLImageElement>;
/** A finger must move this far (CSS px) up to loft, and this far to the side for each step of the aim. */
const SWIPE = 18,
  DRAG = 22;

// The middle of the scoreboard: "Need 18 off 12 balls", and the ending once over.
const needOff = (t: GameStrings, s: State) => {
  const balls = ballsLeft(s);
  return fill(t.match.needOff, {
    n: Math.max(0, s.target - s.runs),
    balls: fill(balls === 1 ? t.ball : t.balls, { n: balls })
  });
};
const ending = (t: GameStrings, s: State) =>
  won(s) ? t.youWin : s.wickets >= MATCH.wickets ? t.bowledOut : t.outOfBalls;
/** The last ball's result in the site's language, for the aria-live text. */
const resultText = (t: GameStrings, s: State) => fill(t.cricket[s.result!.kind], { n: s.result!.runs });
const sentence = (t: GameStrings, s: State) =>
  fill(t.innings, { runs: s.runs, wickets: s.wickets, balls: ballsLeft(s), target: s.target });
const boardOf = (t: GameStrings, s: State) => ({
  runs: s.runs,
  wickets: s.wickets,
  middle: s.over ? ending(t, s) : needOff(t, s),
  target: s.target,
  chips: [...s.thisOver]
});

// Rising notes for a boundary (three for a six), a falling buzz for a wicket.
const resultSound = (s: State) => {
  const r = s.result;
  if (!r) return;
  if (r.runs >= 4) {
    tone(523, 523, 0.08, 0.12, 0.2);
    tone(784, 784, 0.2, 0.3, 0.2);
  }
  if (r.runs === 6) tone(1047, 1047, 0.34, 0.4, 0.2);
  if (r.out) tone(300, 110, 0.05, 0.4, 0.18, 'sawtooth');
};

/**
 * Pixel cricket: chase a target against the computer bowler, seen from behind the stumps. Pick the aim, then swing
 * as the ball reaches the bat; a loft can go for six but can be caught. The score is the person's runs.
 * In the demo the computer bats, a match after a match, at 30 frames a second.
 */
export default function Cricket({ running, onScore, onOver, label, helpId, name, t, level, length, demo }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef<State>(null as unknown as State);
  // As in the app, the demo bats a Normal match of the default length; Play starts the picked one.
  s.current ??= demo ? newMatch(1, MATCH.overs, seed()) : newMatch(level ?? 1, length ?? MATCH.overs, seed());
  // A swing is a press: it goes into the next tick once. The aim stays for the next ball.
  const input = useRef({ held: new Set<string>(), swing: false, loft: false, aim: 0 as Aim });
  // A finger on the canvas: a drag to the side turns the aim, a lift swings, a swipe up swings a loft.
  const finger = useRef<{ id: number; x: number; y: number; from: Aim; swung: boolean; moved: boolean } | null>(null);
  const [board, setBoard] = useState(() => boardOf(t, s.current));
  const [said, setSaid] = useState('');
  // Before Play the board shows the chase Play will start, following match settings.
  const shown = demo ? boardOf(t, newMatch(level ?? 1, length ?? MATCH.overs)) : board;
  const latest = useRef({ onScore, onOver, t });
  latest.current = { onScore, onOver, t };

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
    // The demo leaves out the result banner, so nothing sits under the Play button.
    const paint = () =>
      draw(ctx, s.current, backdrop, loaded.has('sprites') ? images.sprites : null, still.matches, !demo);
    // The day stadium in light mode, the dusk stadium in dark mode.
    let night: boolean | undefined;
    const sync = (redraw = false) => {
      const dark = html.classList.contains('dark');
      if (dark === night && !redraw) return;
      night = dark;
      const scene = dark ? 'dusk' : 'day';
      stadium(bg, loaded.has(scene) ? images[scene] : null, dark);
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
    let results = s.current.n;
    let hits = s.current.hits;
    const tick = (now: number) => {
      const g = s.current;
      const k = input.current;
      acc += Math.min(MATCH.maxFrame, Math.max(0, (now - last) / 1000));
      last = now;
      while (acc >= MATCH.step && !g.over) {
        acc -= MATCH.step;
        if (demo) {
          step(g, autoplay(g));
          continue;
        }
        const loft = k.loft || CONTROLS.loft.some((code) => k.held.has(code));
        step(g, { swing: k.swing, loft, aim: k.aim });
        k.swing = false;
        // A swipe's loft lasts until the finger lifts, or for the one tick of its swing.
        if (!finger.current) k.loft = false;
      }
      // A finished demo starts the next match.
      if (demo && g.over) {
        Object.assign(g, newMatch(1, MATCH.overs, seed()));
        results = g.n;
        hits = g.hits;
      }
      // The demo paints at 30 fps, half the main-thread cost; a match paints every frame.
      if (!demo || now - painted >= 30) {
        painted = now;
        paint();
      }
      if (demo) {
        raf = requestAnimationFrame(tick);
        return;
      }
      // The knock of the bat, as it meets the ball.
      if (g.hits !== hits) {
        hits = g.hits;
        tone(900, 300, 0, 0.06, 0.25, 'square');
      }
      const text = latest.current.t;
      if (g.n !== results) {
        results = g.n;
        resultSound(g);
        setBoard(boardOf(text, g));
        latest.current.onScore(g.runs);
        if (!g.over) setSaid(`${resultText(text, g)}. ${sentence(text, g)}`);
      }
      if (g.over) {
        // The match ends after the last result's pause, in a later tick: the board shows the ending.
        setBoard(boardOf(text, g));
        setSaid(`${resultText(text, g)}. ${text.matchEnd} ${ending(text, g)}. ${sentence(text, g)}`);
        latest.current.onOver(`${ending(text, g)}, ${g.runs}/${g.wickets}`);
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
      input.current.swing = input.current.loft = false;
    };
  }, [running, demo]);

  const swing = (loft = false) => {
    input.current.swing = true;
    input.current.loft = loft;
  };
  const turn = (by: -1 | 1) => {
    input.current.aim = aimStep(input.current.aim, by);
  };
  // The aim keys held at a press give the aim: A left, W straight, D right, and two together the aim between them.
  const aimKeys = () => {
    const k = input.current;
    const down = (codes: string[]) => codes.some((code) => k.held.has(code));
    const l = down(CONTROLS.left);
    const w = down(CONTROLS.straight);
    const r = down(CONTROLS.right);
    if (l !== r) k.aim = l ? (w ? -1 : -2) : w ? 1 : 2;
    else if (w || l) k.aim = 0;
  };
  const key = (e: KeyboardEvent, isDown: boolean) => {
    if (demo || !GAME_KEYS.includes(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    const held = input.current.held;
    if (!isDown) return void held.delete(e.code);
    if (!running || e.repeat) return;
    held.add(e.code);
    if (e.code === CONTROLS.swing) swing();
    else aimKeys();
  };
  useGameKeys(canvas, key, () => input.current.held.clear());

  // As in the app: a mouse click swings at once. A finger swings when it lifts (a tap) or when it swipes up; a drag
  // to the side only aims.
  const pointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!running || demo || finger.current || e.button !== 0) return;
    const mouse = e.pointerType === 'mouse';
    if (mouse) swing();
    finger.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      from: input.current.aim,
      swung: mouse,
      moved: false
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const pointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const f = finger.current;
    if (f?.id !== e.pointerId) return;
    const dx = e.clientX - f.x;
    const dy = e.clientY - f.y;
    if (-dy > SWIPE && -dy > Math.abs(dx) && !f.moved) {
      input.current.loft = true;
      if (!f.swung) input.current.swing = true;
      f.swung = true;
    } else if (!f.swung && Math.abs(dx) >= DRAG) {
      f.moved = true;
      input.current.aim = Math.max(-2, Math.min(2, f.from + Math.trunc(dx / DRAG))) as Aim;
    }
  };
  const pointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const f = finger.current;
    if (f?.id !== e.pointerId) return;
    if (e.type === 'pointerup' && !f.swung && !f.moved) input.current.swing = true;
    finger.current = null;
  };

  return (
    <div className="pf-game-play" data-cricket="">
      <canvas
        ref={canvas}
        className="pf-game-canvas"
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
        score={`${shown.runs}/${shown.wickets}`}
        middle={shown.middle}
        otherScore={String(shown.target)}
        other={t.match.target}
        timeLeft={t.timeLeft}
      />
      {/* This over, ball by ball: runs, W for a wicket, wd for a wide. */}
      {!demo && board.chips.length > 0 && (
        <p className="pf-game-overchips" aria-hidden="true">
          {board.chips.map((chip, i) => (
            <i key={i} data-kind={chip === 'W' ? 'out' : chip === '4' || chip === '6' ? 'four' : undefined}>
              {chip}
            </i>
          ))}
        </p>
      )}
      {/* Touch screens only: the left thumb steps the aim, the right one swings, or lofts in one tap. */}
      {!demo && (
        <div className="pf-game-pad">
          <TouchPad
            on={running}
            buttons={[
              { name: t.aimLeft, icon: 'left', down: () => turn(-1) },
              { name: t.aimRight, icon: 'right', down: () => turn(1) }
            ]}
          />
          <TouchPad
            on={running}
            cluster
            buttons={[
              { name: t.loft, label: t.loft, icon: 'loft', down: () => swing(true) },
              { name: t.swing, label: t.swing, icon: 'swing', down: () => swing() }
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
