'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { Board } from '../board';
import { H, SCALE, useCanvasGame, W, type Ink } from '../canvas';
import { useGameKeys } from '../keys';
import { clock, type GameProps } from '../registry';
import { BLOCKS, drop, shift, start, step, total, type Blocks } from './rules';

// The target poster, small, at the left; your poster at the right. Both sit under the scoreboard.
const TARGET = { x: 14, cell: 13 };
const OWN = { x: 280, cell: 17 };
const BOTTOM = H - 5;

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

function poster(ctx: CanvasRenderingContext2D, ink: Ink, b: Blocks, at: { x: number; cell: number }, full: boolean) {
  const { x, cell } = at;
  ctx.strokeStyle = ink.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 1.5, BOTTOM - BLOCKS.rows * cell - 1.5, BLOCKS.cols * cell + 3, BLOCKS.rows * cell + 3);
  for (let c = 0; c < BLOCKS.cols; c++)
    for (let r = 0; r < (full ? BLOCKS.rows : b.filled[c]!); r++)
      slab(ctx, ink, b.target[c]![r]!, x + c * cell, BOTTOM - (r + 1) * cell, cell);
}

function paint(ctx: CanvasRenderingContext2D, ink: Ink, b: Blocks) {
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, W, H);
  poster(ctx, ink, b, TARGET, true);
  poster(ctx, ink, b, OWN, false);
  const { x, cell } = OWN;
  const rows = BLOCKS.rows;
  // The hanging slab over its column, or on its way down.
  const top = BOTTOM - (rows + 1) * cell - 2;
  let y = top;
  const f = b.falling;
  if (f) {
    const land = BOTTOM - (Math.min(b.filled[f.col]!, rows - 1) + 1) * cell;
    y = top + (land - top) * (1 - f.left / BLOCKS.fall);
  }
  if (!b.over) slab(ctx, ink, b.colour, x + (f?.col ?? b.col) * cell, y, cell);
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
    (ctx, ink) => paint(ctx, ink, b.current),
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
