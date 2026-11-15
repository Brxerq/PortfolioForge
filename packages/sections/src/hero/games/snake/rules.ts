import { FEEL, SNAKE } from './config';

/**
 * The Byte snake's rules, without drawing. A grid of `cols` by `rows` cells whose edges wrap around. The snake eats
 * bugs and grows; the round ends when it bites itself (from the grace second on) or when the time is up.
 */
export type Cell = { x: number; y: number };
/** 0 right, 1 down, 2 left, 3 up. */
export type Dir = 0 | 1 | 2 | 3;
export const STEPS: Record<Dir, Cell> = {
  0: { x: 1, y: 0 },
  1: { x: 0, y: 1 },
  2: { x: -1, y: 0 },
  3: { x: 0, y: -1 }
};

export type Snake = {
  cols: number;
  rows: number;
  /** Head first. */
  body: Cell[];
  /** Where the tail end was before the last move, to slide it smoothly. */
  was: Cell;
  dir: Dir;
  /** Turns asked for, done one per move. */
  turns: Dir[];
  bug: Cell;
  eaten: number;
  /** Cells still to grow. */
  grow: number;
  t: number;
  /** Seconds to the next move, and per move now. */
  wait: number;
  every: number;
  /** Moves since each bug was eaten: a bulge runs down the body. */
  meals: number[];
  bit: boolean;
  over: boolean;
  /** What happened in the last step, for the effects and the live text. */
  happened: ('move' | 'eat' | 'bite')[];
};

const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;

/** A free cell for the next bug, not on the snake and not right in front of its head. */
export function placeBug(s: Snake, rnd: () => number): Cell {
  const head = s.body[0]!;
  for (let i = 0; i < 200; i++) {
    const c = { x: Math.floor(rnd() * s.cols), y: Math.floor(rnd() * s.rows) };
    const near = Math.abs(c.x - head.x) + Math.abs(c.y - head.y) < 3;
    if (!near && !s.body.some((b) => same(b, c))) return c;
  }
  // A crowded grid: the first free cell.
  for (let y = 0; y < s.rows; y++)
    for (let x = 0; x < s.cols; x++) if (!s.body.some((b) => same(b, { x, y }))) return { x, y };
  return { x: 0, y: 0 };
}

export function start(cols = 50, rows = 10, rnd: () => number = Math.random): Snake {
  const y = Math.floor(rows / 2);
  const x = Math.min(cols - 1, Math.max(FEEL.length, Math.floor(cols / 5)));
  const body = Array.from({ length: FEEL.length }, (_, i) => ({ x: x - i, y }));
  const s: Snake = {
    cols,
    rows,
    body,
    was: { x: x - FEEL.length, y },
    dir: 0,
    turns: [],
    bug: { x: 0, y: 0 },
    eaten: 0,
    grow: 0,
    t: 0,
    wait: FEEL.every,
    every: FEEL.every,
    meals: [],
    bit: false,
    over: false,
    happened: []
  };
  // The first bug sits on the snake's row, a little way ahead, so the first meal is easy to see.
  s.bug = { x: Math.min(cols - 1, x + Math.max(5, Math.floor(cols / 4))), y };
  if (s.body.some((b) => same(b, s.bug))) s.bug = placeBug(s, rnd);
  return s;
}

/** Asks for a turn to `dir`. A turn back on itself or the way it already goes is ignored; at most two wait. */
export function turn(s: Snake, dir: Dir) {
  const last = s.turns[s.turns.length - 1] ?? s.dir;
  if (dir === last || (dir + 2) % 4 === last || s.turns.length >= 2) return;
  s.turns.push(dir);
}

/** Turns left (-1) or right (+1) of the way it goes (or will go after the turns waiting). */
export const turnBy = (s: Snake, by: -1 | 1) => turn(s, (((s.turns[s.turns.length - 1] ?? s.dir) + by + 4) % 4) as Dir);

export const timeLeft = (s: Snake) => Math.max(0, Math.ceil(SNAKE.time - s.t));

function move(s: Snake, rnd: () => number) {
  s.dir = s.turns.shift() ?? s.dir;
  const d = STEPS[s.dir];
  const head = s.body[0]!;
  const next = { x: (head.x + d.x + s.cols) % s.cols, y: (head.y + d.y + s.rows) % s.rows };
  // The tail moves away in this same move unless the snake grows, so its cell is free.
  const growing = s.grow > 0;
  const rest = growing ? s.body : s.body.slice(0, -1);
  if (rest.some((b) => same(b, next)) && s.t >= FEEL.grace) {
    s.bit = true;
    s.over = true;
    s.happened.push('bite');
    return;
  }
  s.was = s.body[s.body.length - 1]!;
  s.body.unshift(next);
  if (growing) s.grow--;
  else s.body.pop();
  s.meals = s.meals.map((m) => m + 1).filter((m) => m < s.body.length);
  s.happened.push('move');
  if (same(next, s.bug)) {
    s.eaten++;
    s.grow++;
    s.meals.push(0);
    s.every = Math.max(FEEL.fastest, s.every - FEEL.faster);
    s.bug = placeBug(s, rnd);
    s.happened.push('eat');
  }
}

/** One step of `dt` seconds. Returns false once the round is over. */
export function step(s: Snake, dt: number, rnd: () => number = Math.random): boolean {
  s.happened = [];
  if (s.over) return false;
  s.t += dt;
  if (s.t >= SNAKE.time) {
    s.over = true;
    return false;
  }
  s.wait -= dt;
  while (s.wait <= 0 && !s.over) {
    s.wait += s.every;
    move(s, rnd);
  }
  return !s.over;
}
