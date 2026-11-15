'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { font, H, SCALE, useCanvasGame, W, type Ink, type View } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { COMMANDS, dead, end, move, PACK, start, step, text, type Move, type Pack } from './rules';

const KEYS: Record<string, Move> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'push',
  KeyA: 'push',
  Space: 'push'
};

/** Where the lines sit: under the scoreboard, from the field's left edge (the prompt) to its right edge. */
function layout({ w, h, top }: View) {
  const row = (h - top - 8) / PACK.rows;
  const cell = (w - 32) / (PACK.cols + 1);
  const size = Math.min(cell / 0.62, row * 0.85);
  return { cell, row, size, x: 16 + cell, y: h - 4 - PACK.rows * row };
}

function paint(ctx: CanvasRenderingContext2D, ink: Ink, p: Pack, view: View) {
  const { cell, row, size, x: x0, y: y0 } = layout(view);
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const at = (c: number, r: number) => [x0 + (c + 0.5) * cell, y0 + (r + 0.5) * row] as const;
  for (let r = 0; r < PACK.rows; r++) {
    const line = p.lines[r]!;
    const words = text(line);
    // A line that can still make a command shows the rest of one, dim, as a shell suggests it.
    const hint = line.length === 1 && !dead(line) ? COMMANDS.find((c) => c.startsWith(words + ' ')) : undefined;
    // The prompt at the start of each line is the wall the words pack against.
    font(ctx, ink.mono, size, 700);
    ctx.fillStyle = ink.muted;
    ctx.fillText('$', x0 - cell, at(0, r)[1]);
    for (let c = 0; c < PACK.cols; c++) {
      const ch = c < words.length ? words[c] : c >= end(line) ? hint?.[c] : ' ';
      if (c < words.length) {
        ctx.fillStyle = dead(line) ? ink.muted : ink.fg;
        font(ctx, ink.mono, size, 700);
      } else if (ch) {
        // The suggestion: dim, but stronger than the empty cells' dots.
        ctx.fillStyle = ink.muted;
        ctx.globalAlpha = 0.6;
        font(ctx, ink.mono, size);
      } else {
        ctx.fillStyle = ink.border;
        font(ctx, ink.mono, size * 0.7);
      }
      if (ch !== ' ') ctx.fillText(ch ?? '.', ...at(c, r));
      ctx.globalAlpha = 1;
    }
    // A dead line is struck through, so it differs by more than its colour.
    if (dead(line)) {
      ctx.fillStyle = ink.muted;
      ctx.fillRect(x0, at(0, r)[1] - 1, words.length * cell, 2);
    }
  }
  // The sliding word, in reverse video like a terminal's selection.
  if (!p.over) {
    const { word, col, row: r } = p.piece;
    ctx.fillStyle = ink.accent;
    ctx.fillRect(x0 + col * cell, y0 + r * row + row * 0.08, word.length * cell, row * 0.84);
    // Dark letters on the accent in both modes: the page's light text on a bright accent is hard to read.
    ctx.fillStyle = ink.dark ? ink.bg : ink.accentFg;
    font(ctx, ink.mono, size, 700);
    [...word].forEach((ch, i) => ctx.fillText(ch, ...at(col + i, r)));
  }
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

/**
 * A command packer on a terminal: shell words slide in along the lines, and a line clears when its words make a
 * whole command. The score is the number of commands run.
 */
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
      setSaid(fill(latest.current.t.games.stack.cleared, { command: pack.ran, n: pack.cleared }));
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
    if (down && !(m === 'push' && e.repeat)) act(m);
  };
  useGameKeys(canvas, key, () => {});
  const s = t.games.stack;

  return (
    <div className="pf-game-play" data-pad-below="">
      {/* Lines read left to right in every language: they are lines of a terminal, not text to mirror. */}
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
