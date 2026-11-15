/**
 * The column packer's rules, without drawing. Shell words slide in from the right as a row of characters, and stop
 * at the left wall or on the characters there. A word lies along the row or, turned, down a column; there are only
 * straight pieces, of 2, 3 and 5 characters. A full column clears and the characters right of it close the gap.
 */
export const PACK = {
  cols: 16,
  rows: 6,
  /** Seconds per one-cell slide, at first and at the fastest. */
  slide: 0.45,
  fastest: 0.15,
  /** Each cleared column takes this off the slide time. */
  faster: 0.02
} as const;

/** The pieces: shell words, the same in every language. */
export const WORDS = ['ls', 'cd', 'rm', 'cp', 'cat', 'git', 'npm', 'ssh', 'pwd', 'mkdir', 'chmod', 'touch'] as const;

export type Piece = { word: string; down: boolean; col: number; row: number };
export type Pack = {
  /** grid[col][row]: the character packed there, or '' for none. */
  grid: string[][];
  piece: Piece;
  /** Time until the next slide. */
  wait: number;
  cleared: number;
  over: boolean;
};
export type Move = 'up' | 'down' | 'turn' | 'push';

/** The cells a piece covers, with the character of each. */
export const cells = (p: Piece) =>
  [...p.word].map((ch, i) => ({ col: p.col + (p.down ? 0 : i), row: p.row + (p.down ? i : 0), ch }));

export function fits(p: Pack, piece: Piece) {
  return cells(piece).every(
    ({ col, row }) => col >= 0 && col < PACK.cols && row >= 0 && row < PACK.rows && !p.grid[col]![row]
  );
}

const empty = () => Array<string>(PACK.rows).fill('');

function spawn(p: Pack, random: () => number) {
  const word = WORDS[Math.floor(random() * WORDS.length)]!;
  p.piece = { word, down: false, col: PACK.cols - word.length, row: Math.floor(PACK.rows / 2) };
  if (!fits(p, p.piece)) p.over = true;
}

export function start(random = Math.random): Pack {
  const p: Pack = {
    grid: Array.from({ length: PACK.cols }, empty),
    piece: { word: '', down: false, col: 0, row: 0 },
    wait: PACK.slide,
    cleared: 0,
    over: false
  };
  spawn(p, random);
  return p;
}

const slideTime = (p: Pack) => Math.max(PACK.fastest, PACK.slide - p.cleared * PACK.faster);

function lock(p: Pack, random: () => number) {
  for (const { col, row, ch } of cells(p.piece)) p.grid[col]![row] = ch;
  const kept = p.grid.filter((column) => !column.every(Boolean));
  const gone = PACK.cols - kept.length;
  p.cleared += gone;
  p.grid = [...kept, ...Array.from({ length: gone }, empty)];
  p.wait = slideTime(p);
  spawn(p, random);
}

/** A key or button. Returns true when it changed something. */
export function move(p: Pack, m: Move, random = Math.random): boolean {
  if (p.over) return false;
  const piece = p.piece;
  if (m === 'up' || m === 'down') {
    const next = { ...piece, row: piece.row + (m === 'up' ? -1 : 1) };
    if (!fits(p, next)) return false;
    p.piece = next;
    return true;
  }
  if (m === 'turn') {
    // A word turns about its first character; near an edge it moves in to fit.
    for (const shift of [0, -1, -2, -3, -4, 1]) {
      const next = piece.down
        ? { ...piece, down: false, col: piece.col + shift }
        : { ...piece, down: true, row: piece.row + shift };
      if (fits(p, next)) {
        p.piece = next;
        return true;
      }
    }
    return false;
  }
  while (fits(p, { ...p.piece, col: p.piece.col - 1 })) p.piece.col--;
  lock(p, random);
  return true;
}

/** One step of `dt` seconds. Returns false once a new piece has no room. */
export function step(p: Pack, dt: number, random = Math.random): boolean {
  if (p.over) return false;
  p.wait -= dt;
  if (p.wait <= 0) {
    if (fits(p, { ...p.piece, col: p.piece.col - 1 })) {
      p.piece.col--;
      p.wait += slideTime(p);
    } else lock(p, random);
  }
  return !p.over;
}
