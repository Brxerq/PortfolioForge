/**
 * The column packer's rules, without drawing. Pieces slide in from the right and stop at the left wall or on the
 * cells there; a full column clears and the cells right of it close the gap. The pieces are its own: two and three
 * cell bars, a three cell corner and a five cell cup (no four cell shapes).
 */
export const PACK = {
  cols: 28,
  rows: 5,
  /** Seconds per one-cell slide, at first and at the fastest. */
  slide: 0.45,
  fastest: 0.15,
  /** Each cleared column takes this off the slide time. */
  faster: 0.02
} as const;

type Cell = readonly [col: number, row: number];
export const PIECES: readonly (readonly Cell[])[] = [
  [
    [0, 0],
    [1, 0]
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0]
  ],
  [
    [0, 0],
    [1, 0],
    [0, 1]
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [2, 1]
  ]
];

export type Piece = { cells: Cell[]; col: number; row: number };
export type Pack = {
  /** grid[col][row]: true where a cell is packed. */
  grid: boolean[][];
  piece: Piece;
  /** Time until the next slide. */
  wait: number;
  cleared: number;
  over: boolean;
};
export type Move = 'up' | 'down' | 'turn' | 'push';

const width = (cells: readonly Cell[]) => Math.max(...cells.map((c) => c[0])) + 1;
const height = (cells: readonly Cell[]) => Math.max(...cells.map((c) => c[1])) + 1;

export function fits(p: Pack, cells: readonly Cell[], col: number, row: number) {
  return cells.every(([c, r]) => {
    const x = col + c,
      y = row + r;
    return x >= 0 && x < PACK.cols && y >= 0 && y < PACK.rows && !p.grid[x]![y];
  });
}

function spawn(p: Pack, random: () => number) {
  const cells = PIECES[Math.floor(random() * PIECES.length)]!.map(([c, r]): Cell => [c, r]);
  const col = PACK.cols - width(cells);
  const row = Math.floor((PACK.rows - height(cells)) / 2);
  p.piece = { cells, col, row };
  if (!fits(p, cells, col, row)) p.over = true;
}

export function start(random = Math.random): Pack {
  const p: Pack = {
    grid: Array.from({ length: PACK.cols }, () => Array<boolean>(PACK.rows).fill(false)),
    piece: { cells: [], col: 0, row: 0 },
    wait: PACK.slide,
    cleared: 0,
    over: false
  };
  spawn(p, random);
  return p;
}

const slideTime = (p: Pack) => Math.max(PACK.fastest, PACK.slide - p.cleared * PACK.faster);

/** Turns a quarter turn clockwise, kept at the top left of its box. */
export function turned(cells: readonly Cell[]): Cell[] {
  const h = height(cells);
  return cells.map(([c, r]) => [h - 1 - r, c] as const);
}

function lock(p: Pack, random: () => number) {
  const { cells, col, row } = p.piece;
  for (const [c, r] of cells) p.grid[col + c]![row + r] = true;
  const kept = p.grid.filter((column) => !column.every(Boolean));
  const gone = PACK.cols - kept.length;
  p.cleared += gone;
  p.grid = [...kept, ...Array.from({ length: gone }, () => Array<boolean>(PACK.rows).fill(false))];
  p.wait = slideTime(p);
  spawn(p, random);
}

/** A key or button. Returns true when it changed something. */
export function move(p: Pack, m: Move, random = Math.random): boolean {
  if (p.over) return false;
  const { cells, col, row } = p.piece;
  if (m === 'up' || m === 'down') {
    const to = row + (m === 'up' ? -1 : 1);
    if (!fits(p, cells, col, to)) return false;
    p.piece.row = to;
    return true;
  }
  if (m === 'turn') {
    const next = turned(cells);
    // Near the bottom or the top a turned piece moves in to fit.
    for (const shift of [0, -1, 1, -2]) {
      if (fits(p, next, col, row + shift)) {
        p.piece = { cells: next, col, row: row + shift };
        return true;
      }
    }
    return false;
  }
  let to = col;
  while (fits(p, cells, to - 1, row)) to--;
  p.piece.col = to;
  lock(p, random);
  return true;
}

/** One step of `dt` seconds. Returns false once a new piece has no room. */
export function step(p: Pack, dt: number, random = Math.random): boolean {
  if (p.over) return false;
  p.wait -= dt;
  if (p.wait <= 0) {
    const { cells, col, row } = p.piece;
    if (fits(p, cells, col - 1, row)) {
      p.piece.col--;
      p.wait += slideTime(p);
    } else lock(p, random);
  }
  return !p.over;
}
