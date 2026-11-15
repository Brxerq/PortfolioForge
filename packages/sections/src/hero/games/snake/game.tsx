'use client';
import { useEffect, useRef, useState } from 'react';
import { fill } from '../../../fill';
import { Board } from '../board';
import { H, SCALE, useCanvasGame, W, type Ink } from '../canvas';
import { useGameKeys } from '../keys';
import { clock, type GameProps } from '../registry';
import { fx, grid, paint, react } from './draw';
import { start, step, timeLeft, turn, turnBy, type Dir } from './rules';

const KEYS: Record<string, Dir> = {
  ArrowRight: 0,
  KeyD: 0,
  ArrowDown: 1,
  KeyS: 1,
  ArrowLeft: 2,
  KeyA: 2,
  ArrowUp: 3,
  KeyW: 3
};

/**
 * Byte snake: a phosphor snake of round dots eats pixel bugs and grows. The edges wrap around. The round ends when
 * it bites itself or when the time is up. The score is the bugs eaten.
 */
export default function Snake({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef(start());
  const f = useRef(fx());
  const ink = useRef<Ink | null>(null);
  const [board, setBoard] = useState({ score: 0, time: timeLeft(s.current) });
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, name, t });
  latest.current = { onScore, onOver, name, t };

  useCanvasGame(
    canvas,
    running,
    (ctx, i, v) => {
      ink.current = i;
      // Before the first move the grid follows the field's size; after that it stays for the round.
      const g = grid(v);
      if (s.current.t === 0 && (g.cols !== s.current.cols || g.rows !== s.current.rows))
        s.current = start(g.cols, g.rows);
      paint(ctx, i, s.current, f.current, v, !running);
    },
    (dt) => {
      const g = s.current;
      const bug = g.bug;
      const on = step(g, dt);
      react(f.current, g, ink.current, dt, g.happened.includes('eat') ? bug : null);
      const { onScore, onOver, name, t } = latest.current;
      const time = timeLeft(g);
      setBoard((b) => (b.score === g.eaten && b.time === time ? b : { score: g.eaten, time }));
      if (g.happened.includes('eat')) {
        onScore(g.eaten);
        setSaid(fill(t.games.snake.ate, { n: g.eaten }));
      }
      if (g.bit) setSaid(t.games.snake.bit);
      if (!on) onOver(fill(g.eaten === 1 ? t.games.snake.overOne : t.games.snake.over, { name, n: g.eaten }));
      return on;
    }
  );

  useGameKeys(
    canvas,
    (e, down) => {
      const dir = KEYS[e.code];
      if (dir === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
      // A game key never scrolls the page (that would scroll the game away and pause it), also while paused.
      e.preventDefault();
      if (down && running) turn(s.current, dir);
    },
    () => {}
  );
  useEffect(() => {
    if (!running) s.current.turns = [];
  }, [running]);
  const by = (k: -1 | 1) => () => running && turnBy(s.current, k);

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
      <Board
        name={name}
        score={String(board.score)}
        middle={clock(board.time)}
        timeLeft={t.timeLeft}
        low={board.time < 10}
        timer
      />
      <div className="pf-game-pad">
        <span>
          <button type="button" className="pf-button" disabled={!running} onClick={by(-1)}>
            {t.games.snake.left}
          </button>
        </span>
        <span>
          <button type="button" className="pf-button" disabled={!running} onClick={by(1)}>
            {t.games.snake.right}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
