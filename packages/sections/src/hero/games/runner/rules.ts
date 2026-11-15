import { DOT, FEEL, RUN, THINGS } from './config';

/**
 * The Pixel runner's rules, without drawing. Dot stays at x 0 and the world runs past to the left: a thing's x is
 * its centre's distance ahead of Dot, y is the height of its bottom above the floor.
 */
export type Kind = keyof typeof THINGS;
export type Thing = {
  kind: Kind;
  x: number;
  y: number;
  /** Age in seconds, for its animation. */ t: number;
  hit: boolean;
};
/** What happened in a step, for the effects and the live text. */
export type Happening = { kind: 'jump' | 'land' | 'hit' | 'byte'; x: number; y: number };
export type Input = {
  /** Jump was pressed this step. */ jump: boolean;
  /** Jump is held. */ hold: boolean;
  /** Down is held. */ slide: boolean;
};

export type Run = {
  t: number;
  /** Units run, and the speed now. */
  dist: number;
  speed: number;
  /** Dot's height and climb speed; in a slide while Down is held on the floor. */
  y: number;
  vy: number;
  slide: boolean;
  lives: number;
  /** Seconds left without harm, and of the hit pose. */
  safe: number;
  hurt: number;
  bytes: number;
  things: Thing[];
  /** Units to run until the next thing comes in. */
  next: number;
  /** Last obstacle pattern, so consecutive waves never repeat. */
  pattern: number;
  /** How far ahead of Dot new things come in: just past the right edge. */
  ahead: number;
  score: number;
  over: boolean;
  /** Seconds since the round ended: the world stands still while the end pose plays. */
  end: number;
  happened: Happening[];
};

export const start = (ahead = 360): Run => ({
  t: 0,
  dist: 0,
  speed: FEEL.speed,
  y: 0,
  vy: 0,
  slide: false,
  lives: RUN.lives,
  safe: 0,
  hurt: 0,
  bytes: 0,
  things: [],
  next: 0,
  pattern: -1,
  ahead,
  score: 0,
  over: false,
  end: 0,
  happened: []
});

export const metres = (r: Run) => Math.floor(r.dist / FEEL.metre);
/** The score: the metres in steps of 10 (so the board does not tick on every step), and 10 a byte. */
export const scoreOf = (r: Run) => Math.floor(metres(r) / 10) * 10 + r.bytes * FEEL.byte;
export const onFloor = (r: Run) => r.y <= 0;

/** A box: [left, right, bottom, top]. */
type Box = [number, number, number, number];

/** Dot's box. A slide is low and long, leaning forward. */
export const dotBox = (r: Run): Box =>
  r.slide
    ? [-DOT.slideW / 2 + 3, DOT.slideW / 2 + 3, r.y, r.y + DOT.slideH]
    : [-DOT.w / 2, DOT.w / 2, r.y, r.y + DOT.h];

/** A thing's box, a little smaller than its drawing so a near miss is a miss. */
export function thingBox(th: Thing): Box {
  const s = THINGS[th.kind];
  const m = th.kind === 'byte' ? -2 : 1.5;
  return [th.x - s.w / 2 + m, th.x + s.w / 2 - m, th.y + m, th.y + s.h - m];
}

export function touches(r: Run, th: Thing) {
  const [l, rt, b, t] = dotBox(r);
  const [tl, tr, tb, tt] = thingBox(th);
  return l < tr && rt > tl && b < tt && t > tb;
}

const add = (r: Run, kind: Kind, x: number, y: number = THINGS[kind].y) =>
  r.things.push({ kind, x: r.ahead + x, y, t: 0, hit: false });

/** New patterns unlock as the run progresses. Offsets are seconds apart at the current speed. */
export const PATTERNS: readonly (readonly [Kind, number][])[] = [
  [['bug', 0]],
  [['post', 0]],
  [['drone', 0]],
  [
    ['bug', 0],
    ['bug', 0.16]
  ],
  [
    ['post', 0],
    ['drone', 0.95]
  ],
  [
    ['drone', 0],
    ['post', 0.95]
  ],
  [
    ['bug', 0],
    ['bug', 0.14],
    ['bug', 0.28]
  ],
  [
    ['post', 0],
    ['bug', 0.8],
    ['drone', 1.7]
  ]
];

/** Varied waves, with a landing/reaction gap after the last obstacle. */
function spawn(r: Run, rnd: () => number) {
  const count = r.t < FEEL.drones ? 2 : r.t < 14 ? 4 : r.t < 28 ? 6 : PATTERNS.length;
  // Pick among every pattern except the last, even with an unlucky random source.
  let pick = Math.floor(rnd() * (count - (r.pattern >= 0 ? 1 : 0)));
  if (r.pattern >= 0 && pick >= r.pattern) pick++;
  r.pattern = pick;
  const pattern = PATTERNS[pick]!;
  for (const [kind, delay] of pattern) {
    const x = delay * r.speed;
    add(r, kind, x);
    const y = kind === 'drone' ? 3 : 34;
    if (rnd() < 0.75)
      for (let i = -1; i <= 1; i++) add(r, 'byte', x + i * 14, y - (kind === 'drone' ? 0 : Math.abs(i) * 6));
  }
  r.next = pattern.at(-1)![1] * r.speed + r.speed * (0.85 + rnd() * 0.65) + 35;
}

/** One step of `dt` seconds. Returns false once the round is over and its end pose has played. */
export function step(r: Run, input: Input, dt: number, rnd: () => number = Math.random): boolean {
  r.happened = [];
  if (r.over) {
    r.end += dt;
    r.hurt = Math.max(0, r.hurt - dt);
    for (const th of r.things) if (th.hit) th.t += dt;
    // Dot comes down to the floor before the end pose holds.
    if (r.y > 0 || r.vy > 0) {
      r.vy -= FEEL.gravity * dt;
      r.y = Math.max(0, r.y + r.vy * dt);
      if (r.y === 0) r.vy = 0;
    }
    return r.end < FEEL.end || r.y > 0;
  }
  r.t += dt;
  r.speed = Math.min(FEEL.top, r.speed + FEEL.faster * dt);
  const move = r.speed * dt;
  r.dist += move;
  r.safe = Math.max(0, r.safe - dt);
  r.hurt = Math.max(0, r.hurt - dt);

  // Jump from the floor (also out of a slide); let go early for a short hop; Down in the air falls faster.
  if (input.jump && onFloor(r)) {
    r.vy = FEEL.jump;
    r.happened.push({ kind: 'jump', x: 0, y: 0 });
  }
  if (!input.hold && r.vy > FEEL.cut) r.vy = FEEL.cut;
  const air = r.y > 0 || r.vy > 0;
  if (air) {
    r.vy -= FEEL.gravity * (input.slide ? 2.2 : 1) * dt;
    r.y += r.vy * dt;
    if (r.y <= 0) {
      r.happened.push({ kind: 'land', x: 0, y: 0 });
      r.y = 0;
      r.vy = 0;
    }
  }
  r.slide = input.slide && onFloor(r) && r.vy <= 0;

  r.next -= move;
  if (r.next <= 0 && r.t >= FEEL.calm) spawn(r, rnd);

  for (const th of r.things) {
    th.t += dt;
    th.x -= move + (th.kind === 'bug' && !th.hit ? 16 * dt : 0);
    if (th.hit || !touches(r, th)) continue;
    if (th.kind === 'byte') {
      th.hit = true;
      r.bytes++;
      r.happened.push({ kind: 'byte', x: th.x, y: th.y + THINGS.byte.h / 2 });
    } else if (r.safe <= 0) {
      th.hit = true;
      th.t = 0;
      r.lives--;
      r.safe = FEEL.safe;
      r.hurt = FEEL.hurt;
      r.happened.push({ kind: 'hit', x: th.x, y: th.y + THINGS[th.kind].h / 2 });
    }
  }
  // A picked byte goes at once; a knocked hazard tumbles away for a moment.
  r.things = r.things.filter((th) => th.x > -80 && !(th.hit && (th.kind === 'byte' || th.t > 0.6)));
  r.score = scoreOf(r);
  if (r.lives <= 0) r.over = true;
  return true;
}
