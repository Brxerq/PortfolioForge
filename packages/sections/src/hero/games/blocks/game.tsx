'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { Board } from '../board';
import { H, SCALE, useCanvasGame, W, type Ink, type View } from '../canvas';
import { useGameKeys } from '../keys';
import { clock, type GameProps } from '../registry';
import { BLOCKS, drop, shift, start, step, total, type Blocks } from './rules';

const KEYS: Record<string, 'left' | 'right' | 'drop'> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Space: 'drop',
  ArrowDown: 'drop',
  KeyS: 'drop'
};

/** A flat slab. Each colour has its own mark too (none, a dot, a bar), so slabs differ by more than colour. */
function slab(ctx: CanvasRenderingContext2D, ink: Ink, colour: number, x: number, y: number, size: number) {
  const fills = [ink.accent, ink.fg, ink.muted];
  ctx.fillStyle = fills[colour]!;
  ctx.fillRect(x + 0.5, y + 0.5, size - 1, size - 1);
  ctx.fillStyle = ink.bg;
  if (colour === 1) {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (colour === 2) ctx.fillRect(x + size * 0.2, y + size * 0.44, size * 0.6, size * 0.12);
}

/**
 * The target poster at the left and your own at the right, the same size, side by side and as tall as the field
 * allows under the scoreboard: three rows and, over your own, the row the slab hangs in.
 */
function layout({ w, h, top }: View) {
  const cell = Math.min((h - top - 6) / (BLOCKS.rows + 1), (w - 24) / (BLOCKS.cols * 2 + 1));
  const x = (w - cell * (BLOCKS.cols * 2 + 1)) / 2;
  return { cell, bottom: h - 6, target: x, own: x + cell * (BLOCKS.cols + 1) };
}

function poster(
  ctx: CanvasRenderingContext2D,
  ink: Ink,
  b: Blocks,
  x: number,
  cell: number,
  bottom: number,
  full: boolean
) {
  const width = BLOCKS.cols * cell;
  const height = BLOCKS.rows * cell;
  ctx.fillStyle = ink.surface;
  ctx.fillRect(x, bottom - height, width, height);
  ctx.strokeStyle = ink.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 1.5, bottom - height - 1.5, width + 3, height + 3);
  for (let c = 0; c < BLOCKS.cols; c++)
    for (let r = 0; r < (full ? BLOCKS.rows : b.filled[c]!); r++)
      slab(ctx, ink, b.target[c]![r]!, x + c * cell, bottom - (r + 1) * cell, cell);
}

function paint(ctx: CanvasRenderingContext2D, ink: Ink, b: Blocks, view: View) {
  const { cell, bottom, target, own } = layout(view);
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, view.w, view.h);
  poster(ctx, ink, b, target, cell, bottom, true);
  poster(ctx, ink, b, own, cell, bottom, false);
  const rows = BLOCKS.rows;
  // The hanging slab over its column, or on its way down.
  const top = bottom - (rows + 1) * cell;
  let y = top;
  const f = b.falling;
  if (f) {
    const land = bottom - (Math.min(b.filled[f.col]!, rows - 1) + 1) * cell;
    y = top + (land - top) * (1 - f.left / BLOCKS.fall);
  }
  if (!b.over) slab(ctx, ink, b.colour, own + (f?.col ?? b.col) * cell, y, cell);
}

/**
 * Poster blocks: match the target poster with flat slabs before the clock runs out. The score is one per slab in
 * place, plus the seconds left when the poster is done.
 */
export default function Blocks({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const b = useRef(start());
  const [time, setTime] = useState<number>(BLOCKS.time);
  const [score, setScore] = useState(0);
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, t });
  latest.current = { onScore, onOver, t };
  const s = t.games.blocks;

  useCanvasGame(
    canvas,
    running,
    (ctx, ink, view) => paint(ctx, ink, b.current, view),
    (dt) => {
      const g = b.current;
      const placed = g.placed;
      const go = step(g, dt);
      const { t } = latest.current;
      setTime(Math.ceil(g.time));
      if (g.wrong) setSaid(fill(t.games.blocks.wrong, { n: BLOCKS.penalty }));
      if (g.placed !== placed || !go) {
        const left = Math.ceil(g.time);
        const n = g.placed + (g.placed === total ? left : 0);
        setScore(n);
        latest.current.onScore(n);
      }
      if (!go) {
        const line =
          g.placed === total
            ? fill(t.games.blocks.done, { n: Math.ceil(g.time) })
            : fill(t.games.blocks.timeUp, { n: g.placed, total });
        setSaid(line);
        latest.current.onOver(line);
      }
      return go;
    }
  );

  const act = (a: 'left' | 'right' | 'drop') => {
    if (!running) return;
    if (a === 'drop') drop(b.current);
    else shift(b.current, a === 'left' ? -1 : 1);
  };
  const key = (e: KeyboardEvent, down: boolean) => {
    const a = KEYS[e.code];
    if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (down) act(a);
  };
  useGameKeys(canvas, key, () => {});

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
      <Board name={name} score={String(score)} middle={clock(time)} timeLeft={t.timeLeft} low={time < 10} timer />
      <div className="pf-game-pad">
        <span>
          <button
            type="button"
            className="pf-button"
            aria-label={s.left}
            disabled={!running}
            onClick={() => act('left')}
          >
            ◀
          </button>
          <button
            type="button"
            className="pf-button"
            aria-label={s.right}
            disabled={!running}
            onClick={() => act('right')}
          >
            ▶
          </button>
        </span>
        <span>
          <button type="button" className="pf-button" disabled={!running} onClick={() => act('drop')}>
            {s.drop}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
