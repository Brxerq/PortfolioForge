import type { View } from '../canvas';
import { hash } from '../runner/scene';
import { FEEL } from './config';

/**
 * The Byte snake's board as shapes, without drawing: the game paints them on its canvas and the poster draws the
 * same ones as SVG. Places are in cells unless they say units.
 */

/** The grid on this field: cells across and down, the cell size and the top left, in units. */
export function grid({ w, h, top }: View) {
  const cell = w >= 400 ? FEEL.cell : w / FEEL.phoneCols;
  // A little room at the sides.
  const cols = Math.floor((w - 6) / cell);
  const rows = Math.max(4, Math.floor((h - top - 2) / cell));
  return { cols, rows, cell, x: (w - cols * cell) / 2, y: h - rows * cell - Math.max(0, (h - top - rows * cell) / 2) };
}

/** How faint a piece of decor is: three steps, so the board has depth without hiding the snake. */
export const LEVELS = [0.07, 0.12, 0.18] as const;

/**
 * The decor of a terminal window under the game: dim code lines (x, y, length in cells, level) and a few chip tiles
 * (x, y, level), kept the same for a board size.
 */
export function decor(cols: number, rows: number) {
  const lines: [number, number, number, number][] = [];
  for (let y = 0; y < rows; y++) {
    if (hash(y * 13 + 1) > 0.7) continue;
    // Each line starts near the left edge or the middle, indented a little.
    let x = (hash(y * 13 + 4) < 0.5 ? 1 : Math.floor(cols / 2)) + Math.floor(hash(y * 13 + 2) * 3);
    const end = Math.min(cols - 1, x + 6 + Math.floor(hash(y * 13 + 3) * cols * 0.35));
    for (let i = 0; x < end; i++) {
      const len = Math.min(end - x, 1 + Math.floor(hash(y * 31 + i * 7) * 4));
      lines.push([x, y, len, Math.floor(hash(y * 17 + i) * 3)]);
      x += len + 1;
    }
  }
  const chips = Array.from({ length: Math.max(2, Math.round((cols * rows) / 70)) }, (_, i) => [
    Math.floor(hash(i * 5 + 70) * cols),
    Math.floor(hash(i * 5 + 71) * rows),
    1 + Math.floor(hash(i * 5 + 72) * 2)
  ]) as [number, number, number][];
  return { lines, chips };
}

/** The poster's snake, 12 long, coiled in on itself, head first as steps from the head (going right). */
export const COIL = [
  [0, 0],
  [-1, 0],
  [-2, 0],
  [-3, 0],
  [-4, 0],
  [-4, 1],
  [-4, 2],
  [-3, 2],
  [-2, 2],
  [-1, 2],
  [-1, 1],
  [-2, 1]
] as const;
