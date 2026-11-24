import type { View } from '../canvas';
import { CHASE } from './config';

const odd = (n: number) => (n % 2 ? n : n - 1);

/** The board on this field: cells across and down (both odd), the cell size and the top left, in units. */
export function grid({ w, h, top }: View) {
  const cell = w >= 400 ? CHASE.cell : w / CHASE.phoneCols;
  const cols = Math.max(9, odd(Math.floor((w - 4) / cell)));
  const rows = Math.max(5, odd(Math.floor((h - top - 2) / cell)));
  return { cols, rows, cell, x: (w - cols * cell) / 2, y: h - rows * cell - Math.max(0, (h - top - rows * cell) / 2) };
}

/**
 * The walls as thin bars, the way the game and its poster draw them: a square on each wall cell and a bar to each
 * wall beside it, so the maze reads as lines on the poster, not as solid blocks. In cells, as [x, y, w, h].
 */
export function wallBars(walls: readonly (readonly boolean[])[]) {
  const t = 0.34;
  const a = (1 - t) / 2;
  const out: [number, number, number, number][] = [];
  const wall = (x: number, y: number) => walls[y]?.[x] === true;
  walls.forEach((row, y) =>
    row.forEach((w, x) => {
      if (!w) return;
      // A wall cell alone is a post: drawn larger, so it never reads as a dot.
      if (![wall(x + 1, y), wall(x - 1, y), wall(x, y + 1), wall(x, y - 1)].some(Boolean)) {
        out.push([x + 0.2, y + 0.2, 0.6, 0.6]);
        return;
      }
      out.push([x + a, y + a, t, t]);
      if (wall(x + 1, y)) out.push([x + a + t, y + a, 1 - t, t]);
      if (wall(x, y + 1)) out.push([x + a, y + a + t, t, 1 - t]);
    })
  );
  return out;
}

/** The stamp: a rounded square with two eyes that look the way it goes. In cells, its middle at 0 0. */
export const STAMP = { size: 0.82, round: 0.24, eye: 0.11, look: 0.16 } as const;

/** An eraser: a rounded block with a band across it. In cells, its middle at 0 0. */
export const ERASER = { w: 0.82, h: 0.7, round: 0.18, band: 0.22 } as const;
