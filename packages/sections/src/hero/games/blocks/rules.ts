/**
 * Poster blocks' rules, without drawing. A target poster of flat slabs, 6 columns by 3 rows, in 3 colours. Drop
 * slabs into your own poster, bottom up; a slab that does not match the target there costs time.
 */
export const BLOCKS = {
  cols: 6,
  rows: 3,
  colours: 3,
  /** The clock, in seconds. */
  time: 60,
  /** Seconds off for a slab that does not fit. */
  penalty: 3,
  /** Seconds a dropped slab takes to fall. */
  fall: 0.18
} as const;

export type Blocks = {
  /** target[col][row], row 0 at the bottom: a colour 0, 1 or 2. */
  target: number[][];
  /** How many slabs each column of your poster has. */
  filled: number[];
  /** The hanging slab: its column and colour. */
  col: number;
  colour: number;
  /** A slab on its way down: time left to land, and where. */
  falling: { col: number; left: number } | null;
  time: number;
  placed: number;
  /** Set for one step by a slab that did not fit (for the sound and the live text). */
  wrong: boolean;
  over: boolean;
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const total = BLOCKS.cols * BLOCKS.rows;

/** The colours the poster needs next, one per column that is not full. */
const needed = (b: Blocks) =>
  range(BLOCKS.cols)
    .filter((c) => b.filled[c]! < BLOCKS.rows)
    .map((c) => b.target[c]![b.filled[c]!]!);

function next(b: Blocks, random: () => number) {
  const want = needed(b);
  b.colour = want[Math.floor(random() * want.length)] ?? 0;
}

export function start(random = Math.random): Blocks {
  const b: Blocks = {
    target: range(BLOCKS.cols).map(() => range(BLOCKS.rows).map(() => Math.floor(random() * BLOCKS.colours))),
    filled: range(BLOCKS.cols).map(() => 0),
    col: Math.floor(BLOCKS.cols / 2),
    colour: 0,
    falling: null,
    time: BLOCKS.time,
    placed: 0,
    wrong: false,
    over: false
  };
  next(b, random);
  return b;
}

export function shift(b: Blocks, by: -1 | 1) {
  if (b.over || b.falling) return;
  b.col = Math.min(BLOCKS.cols - 1, Math.max(0, b.col + by));
}

export function drop(b: Blocks) {
  if (b.over || b.falling) return;
  b.falling = { col: b.col, left: BLOCKS.fall };
}

/** One step of `dt` seconds. Returns false once the poster is done or the clock runs out. */
export function step(b: Blocks, dt: number, random = Math.random): boolean {
  if (b.over) return false;
  b.wrong = false;
  b.time = Math.max(0, b.time - dt);
  const f = b.falling;
  if (f && (f.left -= dt) <= 0) {
    b.falling = null;
    const row = b.filled[f.col]!;
    if (row < BLOCKS.rows && b.target[f.col]![row] === b.colour) {
      b.filled[f.col] = row + 1;
      b.placed++;
    } else {
      b.time = Math.max(0, b.time - BLOCKS.penalty);
      b.wrong = true;
    }
    next(b, random);
  }
  if (b.placed === total || b.time <= 0) b.over = true;
  return !b.over;
}
