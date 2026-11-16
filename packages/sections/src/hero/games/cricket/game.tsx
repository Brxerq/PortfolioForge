'use client';
import { useEffect, useRef, useState } from 'react';
import { Board } from '../board';
import { useGameKeys } from '../keys';
import type { GameStrings } from '@portfolioforge/themes';
import { fill } from '../../../fill';
import type { GameProps } from '../registry';
import { ART } from './art';
import { CONTROLS, H, MATCH, W } from './config';
import { SCALE, draw, stadium } from './draw';
import { ballsLeft, newMatch, step, won, type Aim, type State } from './rules';

const GAME_KEYS = [CONTROLS.swing, ...CONTROLS.loft, ...CONTROLS.left, ...CONTROLS.straight, ...CONTROLS.right];
const seed = () => Math.floor(Math.random() * 2 ** 31);
type Images = Record<keyof typeof ART, HTMLImageElement>;

// The middle of the scoreboard: the balls left, as before Play (registry `board`), and the ending once over.
const left = (t: GameStrings, s: State) => {
  const balls = ballsLeft(s);
  return fill(balls === 1 ? t.ball : t.balls, { n: balls });
};
const need = (t: GameStrings, s: State) => fill(t.need, { n: Math.max(0, s.target - s.runs) });
const ending = (t: GameStrings, s: State) =>
  won(s) ? t.youWin : s.wickets >= MATCH.wickets ? t.bowledOut : t.outOfBalls;
/** The last ball's result in the site's language, for the aria-live text. */
const resultText = (t: GameStrings, s: State) => fill(t.cricket[s.result!.kind], { n: s.result!.runs });
const sentence = (t: GameStrings, s: State) =>
  fill(t.innings, { runs: s.runs, wickets: s.wickets, balls: ballsLeft(s), target: s.target });

/**
 * Pixel cricket: chase a target against the computer bowler, seen from behind the stumps. Pick the aim, then swing
 * as the ball reaches the bat; a loft can go for six but can be caught. The score is the person's runs.
 */
export default function Cricket({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef<State>(null as unknown as State);
  s.current ??= newMatch(1, MATCH.overs, seed());
  // A swing is a press: it goes into the next tick once. The aim stays for the next ball.
  const input = useRef({ held: new Set<string>(), swing: false, loft: false, aim: 0 as Aim });
  const [board, setBoard] = useState(() => ({
    runs: 0,
    wickets: 0,
    middle: left(t, s.current),
    need: need(t, s.current)
  }));
  const [said, setSaid] = useState('');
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
    const paint = () => draw(ctx, s.current, backdrop, loaded.has('sprites') ? images.sprites : null, still.matches);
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
    let acc = 0;
    let results = s.current.n;
    const tick = (t: number) => {
      const g = s.current;
      const k = input.current;
      acc += Math.min(MATCH.maxFrame, Math.max(0, (t - last) / 1000));
      last = t;
      while (acc >= MATCH.step && !g.over) {
        acc -= MATCH.step;
        const loft = k.loft || CONTROLS.loft.some((code) => k.held.has(code));
        step(g, { swing: k.swing, loft, aim: k.aim });
        k.swing = k.loft = false;
      }
      paint();
      if (g.n !== results) {
        results = g.n;
        const text = latest.current.t;
        setBoard({
          runs: g.runs,
          wickets: g.wickets,
          middle: g.over ? ending(text, g) : left(text, g),
          need: need(text, g)
        });
        latest.current.onScore(g.runs);
        if (!g.over) setSaid(`${resultText(text, g)}. ${sentence(text, g)}`);
      }
      if (g.over) {
        // The match ends after the last result's pause, in a later tick: the board shows the ending.
        const text = latest.current.t;
        setBoard({ runs: g.runs, wickets: g.wickets, middle: ending(text, g), need: need(text, g) });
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
    };
  }, [running]);

  const swing = (loft = false) => {
    input.current.swing = true;
    input.current.loft = loft;
  };
  const turn = (by: -1 | 1) => {
    const k = input.current;
    k.aim = Math.max(-2, Math.min(2, k.aim + by)) as Aim;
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
    if (!GAME_KEYS.includes(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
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
  // The timing window is short, so a swing goes on pointer down, not on release. Enter on the button still swings.
  const press = (loft: boolean) => ({
    onPointerDown: () => swing(loft),
    onClick: (e: { detail: number }) => {
      if (e.detail === 0) swing(loft);
    }
  });

  return (
    <div className="pf-game-play">
      <canvas
        ref={canvas}
        className="pf-game-canvas"
        width={W * SCALE}
        height={H * SCALE}
        tabIndex={0}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
        onPointerDown={(e) => {
          if (running && e.button === 0) swing();
        }}
      />
      <Board
        name={name}
        score={`${board.runs}/${board.wickets}`}
        middle={board.middle}
        other={board.need}
        timeLeft={t.timeLeft}
      />
      {/* The arrows end in U+FE0E: drawn as text, not as a colour emoji (Windows does that to ◀ and ▶). */}
      <div className="pf-game-pad">
        <span>
          <button
            type="button"
            className="pf-button"
            aria-label={t.aimLeft}
            disabled={!running}
            onClick={() => turn(-1)}
          >
            {'◀︎'}
          </button>
          <button
            type="button"
            className="pf-button"
            aria-label={t.aimRight}
            disabled={!running}
            onClick={() => turn(1)}
          >
            {'▶︎'}
          </button>
        </span>
        <span>
          <button type="button" className="pf-button" disabled={!running} {...press(true)}>
            {t.loft}
          </button>
          <button type="button" className="pf-button" disabled={!running} {...press(false)}>
            {t.swing}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
