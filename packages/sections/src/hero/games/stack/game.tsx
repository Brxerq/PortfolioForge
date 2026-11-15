'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { font, H, SCALE, useCanvasGame, W, type Ink } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { move, PACK, start, step, type Move, type Pack } from './rules';

const CELL = 13;
const X0 = (W - PACK.cols * CELL) / 2;
// The rows sit low in the strip: the scoreboard covers the top middle.
const Y0 = H - PACK.rows * CELL - 6;

const KEYS: Record<string, Move> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'turn',
  ArrowLeft: 'push',
  KeyA: 'push'
};

function paint(ctx: CanvasRenderingContext2D, ink: Ink, p: Pack) {
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, W, H);
  // The wall the pieces pack against, as a terminal draws a box edge.
  ctx.fillStyle = ink.muted;
  ctx.fillRect(X0 - 3, Y0, 1.5, PACK.rows * CELL);
  font(ctx, ink.mono, 8);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const box = (col: number, row: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(X0 + col * CELL + 1, Y0 + row * CELL + 1, CELL - 2, CELL - 2);
  };
  for (let c = 0; c < PACK.cols; c++)
    for (let r = 0; r < PACK.rows; r++) {
      if (p.grid[c]![r]) box(c, r, ink.fg);
      else {
        ctx.fillStyle = ink.border;
        ctx.fillText('.', X0 + (c + 0.5) * CELL, Y0 + (r + 0.5) * CELL);
      }
    }
  for (const [c, r] of p.piece.cells) box(p.piece.col + c, p.piece.row + r, ink.accent);
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ink.muted;
  font(ctx, ink.mono, 10);
  ctx.fillText('$ pack', X0, Y0 - 8);
}

/** A sideways block packer on a terminal grid. The score is the number of columns cleared. */
export default function Stack({ running, onScore, onOver, label, helpId, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const p = useRef(start());
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, t });
  latest.current = { onScore, onOver, t };
  const cleared = useRef(0);
  const ended = useRef(false);
  const [, redraw] = useState(0);

  const after = () => {
    const pack = p.current;
    if (pack.cleared !== cleared.current) {
      cleared.current = pack.cleared;
      latest.current.onScore(pack.cleared);
      setSaid(fill(latest.current.t.games.stack.cleared, { n: pack.cleared }));
    }
    if (pack.over && !ended.current) {
      ended.current = true;
      const line = fill(latest.current.t.games.stack.over, { n: pack.cleared });
      setSaid(line);
      latest.current.onOver(line);
    }
    return !pack.over;
  };

  useCanvasGame(
    canvas,
    running,
    (ctx, ink) => paint(ctx, ink, p.current),
    (dt) => {
      step(p.current, dt);
      return after();
    }
  );

  const act = (m: Move) => {
    if (!running || p.current.over) return;
    if (move(p.current, m)) {
      after();
      redraw((n) => n + 1);
    }
  };
  const key = (e: KeyboardEvent, down: boolean) => {
    const m = KEYS[e.code];
    if (!m || e.ctrlKey || e.metaKey || e.altKey) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (down) act(m);
  };
  useGameKeys(canvas, key, () => {});
  const s = t.games.stack;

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
          <button type="button" className="pf-button" aria-label={s.up} disabled={!running} onClick={() => act('up')}>
            ▲
          </button>
          <button
            type="button"
            className="pf-button"
            aria-label={s.down}
            disabled={!running}
            onClick={() => act('down')}
          >
            ▼
          </button>
        </span>
        <span>
          <button type="button" className="pf-button" disabled={!running} onClick={() => act('turn')}>
            {s.turn}
          </button>
          <button type="button" className="pf-button" disabled={!running} onClick={() => act('push')}>
            {s.push}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
