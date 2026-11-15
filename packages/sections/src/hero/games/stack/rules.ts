/**
 * The command packer's rules, without drawing. Shell words slide in from the right along a line of the terminal and
 * stop at the prompt or one space after the words there. Its own rule: a line clears only when its words make a
 * whole command (`git` then `push`). A line whose words can no longer make one is dead and stays; the round ends
 * when a new word has room on no line.
 */
export const PACK = {
  cols: 28,
  rows: 6,
  /** Seconds per one-cell slide, at first and at the fastest. */
  slide: 0.4,
  fastest: 0.12,
  /** Each command run takes this off the slide time. */
  faster: 0.02,
  /** How often a new word is one that goes on a line already started. */
  helpful: 0.6
} as const;

/** The commands a line can make. Shell words, the same in every language. */
export const COMMANDS = [
  'git push',
  'git pull',
  'npm test',
  'npm run',
  'cd site',
  'ls -la',
  'make all',
  'ssh forge'
] as const;
const FIRST = [...new Set(COMMANDS.map((c) => c.split(' ')[0]!))];
const LAST = [...new Set(COMMANDS.map((c) => c.split(' ')[1]!))];
/** Every word a piece can be. */
export const WORDS = [...FIRST, ...LAST];

export type Piece = { word: string; col: number; row: number };
export type Pack = {
  /** The words on each line, left to right. */
  lines: string[][];
  piece: Piece;
  /** Time until the next slide. */
  wait: number;
  /** Commands run. */
  cleared: number;
  /** The last command run, for the screen and the screen reader. */
  ran: string;
  over: boolean;
};
export type Move = 'up' | 'down' | 'push';

/** The line's text, words one space apart. */
export const text = (line: string[]) => line.join(' ');
/** The first free cell of a line: the prompt, or one space after its words. */
export const end = (line: string[]) => (line.length ? text(line).length + 1 : 0);
/** A line no command can come out of any more. */
export const dead = (line: string[]) =>
  line.length > 0 && !COMMANDS.some((c) => (c + ' ').startsWith(text(line) + ' '));

export const fits = (p: Pack, piece: Piece) =>
  piece.row >= 0 &&
  piece.row < PACK.rows &&
  piece.col >= end(p.lines[piece.row]!) &&
  piece.col + piece.word.length <= PACK.cols;

function pick(p: Pack, random: () => number) {
  // Most words go on a line already started, so a command is often one push away.
  const next = p.lines
    .filter((l) => l.length === 1 && !dead(l))
    .flatMap((l) => COMMANDS.filter((c) => c.startsWith(l[0] + ' ')).map((c) => c.split(' ')[1]!));
  const from = next.length && random() < PACK.helpful ? next : random() < 0.7 ? FIRST : LAST;
  return from[Math.floor(random() * from.length)]!;
}

function spawn(p: Pack, random: () => number) {
  const word = pick(p, random);
  const middle = Math.floor(PACK.rows / 2);
  // The nearest line to the middle with room for the word.
  const rows = Array.from({ length: PACK.rows }, (_, i) => middle + (i % 2 ? -1 : 1) * Math.ceil(i / 2));
  const row = rows.find((r) => fits(p, { word, col: PACK.cols - word.length, row: r }));
  p.piece = { word, col: PACK.cols - word.length, row: row ?? middle };
  if (row === undefined) p.over = true;
}

export function start(random = Math.random): Pack {
  // Two lines start with a first word, so a command to finish shows from the first frame.
  const first = Math.floor(random() * FIRST.length);
  const p: Pack = {
    lines: Array.from({ length: PACK.rows }, (_, r) =>
      r === 1 ? [FIRST[first]!] : r === 4 ? [FIRST[(first + 3) % FIRST.length]!] : []
    ),
    piece: { word: '', col: 0, row: 0 },
    wait: PACK.slide,
    cleared: 0,
    ran: '',
    over: false
  };
  spawn(p, random);
  return p;
}

const slideTime = (p: Pack) => Math.max(PACK.fastest, PACK.slide - p.cleared * PACK.faster);

function lock(p: Pack, random: () => number) {
  const line = p.lines[p.piece.row]!;
  line.push(p.piece.word);
  if ((COMMANDS as readonly string[]).includes(text(line))) {
    p.ran = text(line);
    p.cleared++;
    p.lines[p.piece.row] = [];
  }
  p.wait = slideTime(p);
  spawn(p, random);
}

/** A key or button. Returns true when it changed something. */
export function move(p: Pack, m: Move, random = Math.random): boolean {
  if (p.over) return false;
  if (m === 'push') {
    lock(p, random);
    return true;
  }
  const next = { ...p.piece, row: p.piece.row + (m === 'up' ? -1 : 1) };
  if (!fits(p, next)) return false;
  p.piece = next;
  return true;
}

/** One step of `dt` seconds. Returns false once a new word has no room. */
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
