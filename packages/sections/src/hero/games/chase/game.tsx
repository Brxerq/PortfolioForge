'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { H, SCALE, useCanvasGame, W, type Ink } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { fx, paint, react } from './draw';
import { grid } from './scene';
import { start, steer, steerBy, step, type Dir } from './rules';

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
 * Poster chase: the stamp eats the dots of a maze while three erasers chase it. A paint can turns the erasers for a
 * while, and then the stamp can catch them. Three lives; a cleared board brings a new maze, a little faster.
 */
export default function Chase({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const c = useRef(start());
  const f = useRef(fx());
  const ink = useRef<Ink | null>(null);
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, name, t });
  latest.current = { onScore, onOver, name, t };

  useCanvasGame(
    canvas,
    running,
    (ctx, i, v) => {
      ink.current = i;
      // Before the first move the maze follows the field's size; after that it stays for the round.
      const g = grid(v);
      if (c.current.t === 0 && (g.cols !== c.current.cols || g.rows !== c.current.rows))
        c.current = start(g.cols, g.rows);
      paint(ctx, i, c.current, f.current, v, !running);
    },
    (dt) => {
      const g = c.current;
      const score = g.score;
      const on = step(g, dt);
      react(f.current, g, ink.current, dt);
      const { onScore, onOver, name, t } = latest.current;
      const w = t.games.chase;
      if (g.score !== score) onScore(g.score);
      if (g.happened.includes('can')) setSaid(w.can);
      if (g.happened.includes('catch')) setSaid(w.caught);
      if (g.happened.includes('clear')) setSaid(w.clear);
      if (g.happened.includes('hit') && !g.over) setSaid(fill(w.hit, { n: g.lives }));
      if (!on) onOver(fill(w.over, { name, n: g.score }));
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
      if (down && running) steer(c.current, dir);
    },
    () => {}
  );
  const by = (k: -1 | 1) => () => running && steerBy(c.current, k);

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
        <span>
          <button type="button" className="pf-button" disabled={!running} onClick={by(-1)}>
            {t.games.chase.left}
          </button>
        </span>
        <span>
          <button type="button" className="pf-button" disabled={!running} onClick={by(1)}>
            {t.games.chase.right}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
