import type { View } from '../canvas';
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

/** A continuous centre line; a wrapped edge starts another stroke instead of drawing across the field. */
export function bodyPath(cells: readonly { x: number; y: number }[], cell: number) {
  return cells
    .map((p, i) => {
      const prev = cells[i - 1];
      const join = prev && Math.abs(prev.x - p.x) <= 1.5 && Math.abs(prev.y - p.y) <= 1.5;
      return `${join ? 'L' : 'M'}${(p.x + 0.5) * cell} ${(p.y + 0.5) * cell}`;
    })
    .join(' ');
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
