import { PLANE } from './config';

/** Tap to gain lift; gravity pulls the plane through moving gaps in newspaper clippings. */
export const FOLD = {
  fold: 1,
  calm: 3.4,
  column: 100,
  speed: 70,
  maxSpeed: 145,
  gain: 1.8,
  firstClip: 0.6,
  safe: 1.25,
  gravity: 280,
  flap: 105
} as const;

export type Kind = 'head' | 'clip';
export type Thing = {
  kind: Kind;
  x: number;
  y: number;
  r: number;
  w: number;
  h: number;
  hit: boolean;
  seed: number;
  counted?: boolean;
};
export type Area = { w: number; h: number; top: number };
export type Flight = {
  area: Area;
  k: number;
  y: number;
  vy: number;
  speed: number;
  dist: number;
  time: number;
  things: Thing[];
  next: number;
  clipped: boolean;
  lives: number;
  clips: number;
  passed: number;
  gapY: number;
  safe: number;
  hit: Thing | null;
  picked: Thing | null;
  over: boolean;
};
export const ceil = (f: Flight) => f.area.top + 8.5 * PLANE.size * f.k;
export const floor = (f: Flight) => f.area.h - 6.5 * PLANE.size * f.k;
export const planeX = (f: Flight) => Math.round(f.area.w * 0.22);
export const planeR = (f: Flight) => 4 * PLANE.size * f.k;
export const columns = (f: Flight) => f.passed;
export const score = columns;
const sizeOf = (a: Area) => Math.min(1.7, Math.max(1, (a.h - a.top) / 100));

export function start(area: Area): Flight {
  const f: Flight = {
    area,
    k: sizeOf(area),
    y: 0,
    vy: 0,
    speed: FOLD.speed,
    dist: 0,
    time: 0,
    things: [],
    next: 0,
    clipped: false,
    lives: PLANE.lives,
    clips: 0,
    passed: 0,
    gapY: 0,
    safe: 0,
    hit: null,
    picked: null,
    over: false
  };
  f.y = f.gapY = (ceil(f) + floor(f)) / 2;
  return f;
}

/** Resize without charging a life or leaving an impossible gate on the new field. */
export function refit(f: Flight, area: Area) {
  const share = (f.y - ceil(f)) / Math.max(1, floor(f) - ceil(f));
  f.area = area;
  f.k = sizeOf(area);
  f.y = ceil(f) + share * (floor(f) - ceil(f));
  f.gapY = (ceil(f) + floor(f)) / 2;
  f.things = [];
}

/** A pair of clippings with a reachable gap and a paper clip in its middle. */
export function spawn(f: Flight, rnd = Math.random, only?: Kind): Thing {
  const top = ceil(f),
    bottom = floor(f);
  const band = bottom - top;
  const x = f.area.w + 30 * f.k;
  if (only === 'clip') {
    const t: Thing = { kind: 'clip', x, y: f.y, r: 5 * f.k, w: 0, h: 0, hit: false, seed: rnd() };
    f.things.push(t);
    return t;
  }
  const gap = Math.max(planeR(f) * 4.3, band * (0.38 + rnd() * 0.24 - Math.min(0.12, f.time / 300)));
  f.gapY = Math.max(top + gap / 2, Math.min(bottom - gap / 2, f.gapY + (rnd() - 0.5) * band * 0.5));
  const edge = f.gapY - gap / 2;
  const lower = f.gapY + gap / 2;
  const w = (14 + rnd() * 14) * f.k;
  const gate: Thing = { kind: 'head', x, y: f.area.top, w, h: edge - f.area.top, r: 0, hit: false, seed: rnd() };
  f.things.push(
    gate,
    { ...gate, y: lower, h: f.area.h - lower },
    { kind: 'clip', x: x + w / 2, y: f.gapY, r: 5 * f.k, w: 0, h: 0, hit: false, seed: rnd() }
  );
  return gate;
}

export function touches(t: Thing, px: number, py: number, r: number) {
  if (t.kind === 'clip') return (t.x - px) ** 2 + (t.y - py) ** 2 <= (t.r + r) ** 2;
  const nx = Math.max(t.x, Math.min(px, t.x + t.w));
  const ny = Math.max(t.y, Math.min(py, t.y + t.h));
  return (nx - px) ** 2 + (ny - py) ** 2 <= r * r;
}

/** One press gives one impulse: holding a key never flies on autopilot. */
export function step(f: Flight, dt: number, flap: boolean, rnd = Math.random): boolean {
  if (f.over) return false;
  f.hit = f.picked = null;
  f.time += dt;
  f.safe = Math.max(0, f.safe - dt);
  if (f.time >= FOLD.fold) {
    if (flap) f.vy = -FOLD.flap * f.k;
    f.vy = Math.min(FOLD.flap * 1.7 * f.k, f.vy + FOLD.gravity * f.k * dt);
    f.y += f.vy * dt;
  }
  f.speed = Math.min(FOLD.maxSpeed, f.speed + FOLD.gain * dt);
  f.dist += f.speed * dt;
  const px = planeX(f),
    pr = planeR(f);
  const crash = (t: Thing) => {
    if (f.time < FOLD.calm || f.safe > 0) return;
    f.hit = t;
    f.lives--;
    f.safe = FOLD.safe;
    f.over = f.lives <= 0;
    if (!f.over) {
      f.y = (ceil(f) + floor(f)) / 2;
      f.vy = -FOLD.flap * f.k * 0.45;
      f.things = f.things.filter((t) => t.x > px + 60 * f.k);
    }
  };
  if (f.y < ceil(f) || f.y > floor(f)) {
    f.y = Math.max(ceil(f), Math.min(floor(f), f.y));
    f.vy = 0;
    crash({ kind: 'head', x: px, y: f.y, r: 0, w: 0, h: 0, hit: true, seed: 0 });
  }
  const move = f.speed * f.k * dt;
  for (const t of f.things) {
    t.x -= move;
    if (t.kind === 'head' && t.y === f.area.top && !t.counted && t.x + t.w < px - pr) {
      t.counted = true;
      f.passed++;
    }
  }
  f.things = f.things.filter((t) => t.x + Math.max(t.w, t.r) > -40);
  if (!f.clipped && f.time >= FOLD.fold + FOLD.firstClip) {
    f.clipped = true;
    spawn(f, rnd, 'clip');
  }
  if (f.time >= FOLD.calm && f.dist >= f.next) {
    spawn(f, rnd);
    f.next = f.dist + f.speed * (1.3 + rnd() * 0.65);
  }
  for (const t of [...f.things]) {
    if (t.hit || !touches(t, px, f.y, pr)) continue;
    if (t.kind === 'clip') {
      t.hit = true;
      f.clips++;
      f.picked = t;
    } else if (f.safe <= 0) {
      crash(t);
      break;
    }
  }
  f.things = f.things.filter((t) => !t.hit);
  return !f.over;
}
