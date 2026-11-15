'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { font, H, SCALE, useCanvasGame, W, type Ink, type View } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { cells, move, PACK, start, step, type Move, type Pack } from './rules';

const KEYS: Record<string, Move> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'turn',
  ArrowLeft: 'push',
  KeyA: 'push'
};

/** Where the grid sits: under the scoreboard, as big as the field allows. */
function layout({ w, h, top }: View) {
  const cell = Math.min((w - 32) / PACK.cols, (h - top - 10) / PACK.rows);
  const x = (w - PACK.cols * cell) / 2 + 6;
  return { cell, x, y: h - 6 - PACK.rows * cell };
}

function paint(ctx: CanvasRenderingContext2D, ink: Ink, p: Pack, view: View) {
  const { cell, x: x0, y: y0 } = layout(view);
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // The wall the words pack against, as a terminal draws a box edge.
  font(ctx, ink.mono, cell * 0.8);
  ctx.fillStyle = ink.muted;
  for (let r = 0; r < PACK.rows; r++) ctx.fillText('|', x0 - cell * 0.6, y0 + (r + 0.5) * cell);
  const at = (c: number, r: number) => [x0 + (c + 0.5) * cell, y0 + (r + 0.5) * cell] as const;
  for (let c = 0; c < PACK.cols; c++)
    for (let r = 0; r < PACK.rows; r++) {
      const ch = p.grid[c]![r];
      ctx.fillStyle = ch ? ink.fg : ink.border;
      font(ctx, ink.mono, cell * (ch ? 0.8 : 0.6), ch ? 700 : 400);
      ctx.fillText(ch || '.', ...at(c, r));
    }
  // The sliding word, in reverse video like a terminal's selection.
  if (!p.over)
    for (const { col, row, ch } of cells(p.piece)) {
      ctx.fillStyle = ink.accent;
      ctx.fillRect(x0 + col * cell + 0.5, y0 + row * cell + 0.5, cell - 1, cell - 1);
      ctx.fillStyle = ink.accentFg;
      font(ctx, ink.mono, cell * 0.8, 700);
      ctx.fillText(ch, ...at(col, row));
    }
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

/** A sideways word packer on a terminal grid. The score is the number of columns cleared. */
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
    (ctx, ink, view) => paint(ctx, ink, p.current, view),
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
