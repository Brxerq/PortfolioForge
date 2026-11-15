import { BREAKER } from './config';

/**
 * The Poster breaker's rules, without drawing. The field has one axis along it (`a`, from the paddle to the wall)
 * and one across it (`c`), so the same rules play sideways on the wide strip (paddle on the left) and upright on a
 * phone (paddle at the bottom). The wall is `ALONG` blocks deep and `ACROSS` blocks wide.
 */
export const ALONG = 6;
export const ACROSS = 8;
/** Points per block: an old best of the earlier game does not stay on top. */
export const POINTS = 10;
/** Seconds the ball rests on the paddle before it serves by itself, and the least rest after a lost ball. */
export const SERVE_AFTER = 1.2;
export const SERVE_LOCK = 0.6;

/** `clear`: units along from the paddle that the wall keeps free, so Play and the result never cover it. */
export type Field = { len: number; wide: number; clear?: number };
export type Ball = { a: number; c: number; va: number; vc: number };
export type Breaker = {
  field: Field;
  /** Middle of the paddle, across. */
  paddle: number;
  ball: Ball;
  /** The ball rests on the paddle: the time it has rested. */
  resting: number | null;
  /** Broken blocks, `along * ACROSS + across`. */
  broken: boolean[];
  balls: number;
  score: number;
  /** Seconds since the start. */
  time: number;
  /** Events of the last step, for sound, particles and live text. */
  hits: { i: number; j: number }[];
  bounced: boolean;
  lost: boolean;
  over: boolean;
};

/** Sizes that follow the field: paddle half length, ball radius, speed, the wall's place. */
export const sizes = ({ len, wide, clear }: Field) => ({
  half: Math.max(12, wide * 0.12),
  thick: Math.max(6, len * 0.035, wide * 0.04),
  /** The paddle's face, along. Upright (a phone), higher, so the balls left fit under the paddle. */
  face: Math.max(8, len * 0.035, len > wide * 2 ? 0 : wide * 0.06),
  r: Math.max(4, Math.min(len, wide) * 0.03),
  speed: Math.max(110, len * 0.5),
  /** The wall, along: from `wall` to `len - gap`. It keeps clear of the middle, where Play and the result sit. */
  wall: Math.min(len * 0.7, Math.max(len * (len > wide * 2 ? 0.6 : 0.58), clear ?? 0)),
  gap: Math.max(2, len * 0.012)
});

/** A block's box: along from a0 to a1, across from c0 to c1. */
export function block(f: Field, i: number, j: number) {
  const s = sizes(f);
  const depth = (f.len - s.gap - s.wall) / ALONG;
  const w = f.wide / ACROSS;
  return { a0: s.wall + i * depth, a1: s.wall + (i + 1) * depth, c0: j * w, c1: (j + 1) * w };
}

const rest = (g: Breaker) => {
  const s = sizes(g.field);
  g.ball = { a: s.face + s.thick + s.r, c: g.paddle, va: 0, vc: 0 };
};

export function start(field: Field): Breaker {
  const g: Breaker = {
    field,
    // Off the middle, so Play and Resume do not cover the paddle on a phone.
    paddle: field.wide * 0.25,
    ball: { a: 0, c: 0, va: 0, vc: 0 },
    resting: 0,
    broken: Array<boolean>(ALONG * ACROSS).fill(false),
    balls: BREAKER.balls,
    score: 0,
    time: 0,
    hits: [],
    bounced: false,
    lost: false,
    over: false
  };
  rest(g);
  return g;
}

/** The field changed shape (the window turned): scale the paddle, put the ball back on it, keep the rest. */
export function refit(g: Breaker, field: Field) {
  g.paddle = (g.paddle / g.field.wide) * field.wide;
  g.field = field;
  g.resting = Math.min(g.resting ?? 0, SERVE_AFTER - SERVE_LOCK);
  rest(g);
}

export const brokenCount = (g: Breaker) => g.broken.filter(Boolean).length;

/** Serves the resting ball, at a slight angle away from the middle. Does nothing in the lock after a lost ball. */
export function serve(g: Breaker, rnd = Math.random) {
  if (g.over || g.resting === null || g.resting < SERVE_LOCK) return false;
  const s = sizes(g.field);
  const side = g.paddle < g.field.wide / 2 ? 1 : -1;
  const angle = side * (0.25 + rnd() * 0.35);
  g.ball.va = Math.cos(angle) * s.speed;
  g.ball.vc = Math.sin(angle) * s.speed;
  g.resting = null;
  return true;
}

/** One step of `dt` seconds; `move` is -1, 0 or 1 across. Returns false once the round is over. */
export function step(g: Breaker, dt: number, move: number, rnd = Math.random): boolean {
  if (g.over) return false;
  g.hits = [];
  g.bounced = false;
  g.lost = false;
  g.time += dt;
  const { field } = g;
  const s = sizes(field);
  g.paddle = Math.min(field.wide - s.half, Math.max(s.half, g.paddle + move * field.wide * 0.9 * dt));
  if (g.resting !== null) {
    g.resting += dt;
    rest(g);
    if (g.resting >= SERVE_AFTER) serve(g, rnd);
    return true;
  }
  const b = g.ball;
  b.a += b.va * dt;
  b.c += b.vc * dt;
  // Side edges and the far end.
  if (b.c < s.r) [b.c, b.vc, g.bounced] = [s.r, Math.abs(b.vc), true];
  if (b.c > field.wide - s.r) [b.c, b.vc, g.bounced] = [field.wide - s.r, -Math.abs(b.vc), true];
  if (b.a > field.len - s.r) [b.a, b.va, g.bounced] = [field.len - s.r, -Math.abs(b.va), true];
  // The paddle: the farther from its middle, the steeper it sends the ball back.
  const face = s.face + s.thick;
  if (b.va < 0 && b.a - s.r <= face && b.a - s.r >= s.face - s.r && Math.abs(b.c - g.paddle) <= s.half + s.r) {
    const off = Math.max(-1, Math.min(1, (b.c - g.paddle) / s.half));
    const speed = Math.min(s.speed * 1.6, Math.hypot(b.va, b.vc) * 1.02);
    const angle = off * 1.05;
    b.va = Math.cos(angle) * speed;
    b.vc = Math.sin(angle) * speed;
    b.a = face + s.r;
    g.bounced = true;
  }
  // One block per step: the nearest overlap, bounced off its shallower side.
  for (let i = 0; i < ALONG && !g.hits.length; i++)
    for (let j = 0; j < ACROSS; j++) {
      if (g.broken[i * ACROSS + j]) continue;
      const k = block(field, i, j);
      const na = Math.max(k.a0, Math.min(b.a, k.a1));
      const nc = Math.max(k.c0, Math.min(b.c, k.c1));
      if ((b.a - na) ** 2 + (b.c - nc) ** 2 > s.r * s.r) continue;
      g.broken[i * ACROSS + j] = true;
      g.hits.push({ i, j });
      g.score += POINTS;
      const da = Math.min(Math.abs(b.a + s.r - k.a0), Math.abs(k.a1 - (b.a - s.r)));
      const dc = Math.min(Math.abs(b.c + s.r - k.c0), Math.abs(k.c1 - (b.c - s.r)));
      if (da <= dc) b.va = -b.va;
      else b.vc = -b.vc;
      break;
    }
  if (brokenCount(g) === g.broken.length) g.over = true;
  // Past the paddle: a ball lost.
  if (b.a < -s.r * 2) {
    g.balls--;
    g.lost = true;
    if (g.balls <= 0) g.over = true;
    else {
      g.resting = 0;
      rest(g);
    }
  }
  return !g.over;
}
