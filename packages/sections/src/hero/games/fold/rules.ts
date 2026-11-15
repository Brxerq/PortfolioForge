import { PLANE } from './config';

/**
 * The Paper plane's rules, without drawing. The page scrolls left under a plane that stays at one x; holding Up
 * climbs, Down dives, nothing glides gently down. Ceiling and floor only stop the plane. Ink blots, stamps and
 * headline blocks cost a plane and vanish; paper clips are counted on their own. The score is the columns flown.
 */
export const FOLD = {
  /** Seconds the opening fold takes; the plane takes no input until then. */
  fold: 1,
  /** No hazard on the page before this many seconds. */
  calm: 4,
  /** A column's width in units: one column flown is one point. */
  column: 100,
  /** Scroll speed at first and at most, units per second, and the gain per second. */
  speed: 70,
  maxSpeed: 150,
  gain: 1.6,
  /** The first paper clip comes this long after the fold, before any hazard. */
  firstClip: 0.6,
  /** Seconds a hit plane cannot be hit again. */
  safe: 1.6
} as const;

export type Kind = 'blot' | 'stamp' | 'head' | 'clip';
/** A thing on the page. Round ones have `r`; a headline block is a box `w` by `h` hanging from the top or standing on the floor. */
export type Thing = { kind: Kind; x: number; y: number; r: number; w: number; h: number; hit: boolean; seed: number };
export type Area = { w: number; h: number; top: number };

export type Flight = {
  area: Area;
  /** Units per size step: things and the plane grow on a tall field (a phone). */
  k: number;
  y: number;
  vy: number;
  speed: number;
  /** Distance flown, units. */
  dist: number;
  time: number;
  things: Thing[];
  /** Distance at which the next thing comes in. */
  next: number;
  /** The first paper clip has come in. */
  clipped: boolean;
  lives: number;
  clips: number;
  /** Seconds left of the safe time after a hit. */
  safe: number;
  /** Events of the last step. */
  hit: Thing | null;
  picked: Thing | null;
  over: boolean;
};

/** The plane is drawn 24 units tall: keep it clear of the top rule and the fold line. */
export const ceil = (f: Flight) => f.area.top + 17 * f.k;
export const floor = (f: Flight) => f.area.h - 13 * f.k;
export const planeX = (f: Flight) => Math.round(f.area.w * 0.22);
export const planeR = (f: Flight) => 8 * f.k;
export const columns = (f: Flight) => Math.floor(f.dist / FOLD.column);
export const score = columns;

const sizeOf = (a: Area) => Math.min(1.7, Math.max(1, (a.h - a.top) / 100));

export function start(area: Area): Flight {
  const k = sizeOf(area);
  const f: Flight = {
    area,
    k,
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
    safe: 0,
    hit: null,
    picked: null,
    over: false
  };
  f.y = (ceil(f) + floor(f)) / 2;
  return f;
}

/** The field changed size: keep the plane at the same height share, and the things where they are on the page. */
export function refit(f: Flight, area: Area) {
  const share = (f.y - ceil(f)) / Math.max(1, floor(f) - ceil(f));
  f.area = area;
  f.k = sizeOf(area);
  f.y = ceil(f) + share * (floor(f) - ceil(f));
  f.things = f.things.filter((t) => t.kind !== 'head');
}

/** Adds the next thing at the right edge: one at a time, never a pair with a gap between. */
export function spawn(f: Flight, rnd = Math.random, only?: Kind): Thing {
  const top = ceil(f);
  const bottom = floor(f);
  const band = bottom - top;
  const roll = rnd();
  const x = f.area.w + 30 * f.k;
  const kind: Kind = only ?? (roll < 0.34 ? 'blot' : roll < 0.6 ? 'stamp' : roll < 0.84 ? 'head' : 'clip');
  let t: Thing;
  if (kind === 'head') {
    const h = band * (0.32 + rnd() * 0.2);
    const w = (24 + rnd() * 18) * f.k;
    t = { kind, x, y: rnd() < 0.5 ? top : bottom - h, r: 0, w, h, hit: false, seed: rnd() };
  } else {
    const r = (kind === 'blot' ? 6 + rnd() * 5 : kind === 'stamp' ? 8 : 5) * f.k;
    t = { kind, x, y: top + r + rnd() * (band - 2 * r), r, w: 0, h: 0, hit: false, seed: rnd() };
  }
  f.things.push(t);
  return t;
}

/** True when the plane (a circle at px, py) touches the thing. */
export function touches(t: Thing, px: number, py: number, r: number) {
  if (t.kind !== 'head') return (t.x - px) ** 2 + (t.y - py) ** 2 <= (t.r + r) ** 2;
  const nx = Math.max(t.x, Math.min(px, t.x + t.w));
  const ny = Math.max(t.y, Math.min(py, t.y + t.h));
  return (nx - px) ** 2 + (ny - py) ** 2 <= r * r;
}

/** One step of `dt` seconds; `pitch` is -1 (climb), 0 or 1 (dive). Returns false once the planes are gone. */
export function step(f: Flight, dt: number, pitch: number, rnd = Math.random): boolean {
  if (f.over) return false;
  f.hit = null;
  f.picked = null;
  f.time += dt;
  f.safe = Math.max(0, f.safe - dt);
  // Glide: a hold climbs or dives, nothing sinks gently; the air slows every change.
  const lift = f.time < FOLD.fold ? 0 : pitch < 0 ? -300 : pitch > 0 ? 340 : 40;
  f.vy += lift * f.k * dt;
  f.vy *= 1 - Math.min(1, 3 * dt);
  f.vy = Math.max(-95 * f.k, Math.min(110 * f.k, f.vy));
  f.y += f.vy * dt;
  if (f.y < ceil(f)) [f.y, f.vy] = [ceil(f), Math.max(0, f.vy)];
  if (f.y > floor(f)) [f.y, f.vy] = [floor(f), Math.min(0, f.vy)];
  f.speed = Math.min(FOLD.maxSpeed, f.speed + FOLD.gain * dt);
  const move = f.speed * f.k * dt;
  f.dist += f.speed * dt;
  for (const t of f.things) t.x -= move;
  f.things = f.things.filter((t) => t.x + Math.max(t.w, t.r) > -40);
  // A paper clip comes in first, to fly to; the first hazard comes after the calm, then one every so often.
  if (!f.clipped && f.time >= FOLD.fold + FOLD.firstClip) {
    f.clipped = true;
    spawn(f, rnd, 'clip');
  }
  if (f.time >= FOLD.calm && f.dist >= f.next) {
    spawn(f, rnd);
    f.next = f.dist + 95 + rnd() * 70 - Math.min(35, (f.speed - FOLD.speed) * 0.4);
  }
  const px = planeX(f);
  const pr = planeR(f);
  for (const t of f.things) {
    if (t.hit || !touches(t, px, f.y, pr)) continue;
    if (t.kind === 'clip') {
      t.hit = true;
      f.clips++;
      f.picked = t;
    } else if (f.safe <= 0) {
      t.hit = true;
      f.lives--;
      f.safe = FOLD.safe;
      f.hit = t;
      if (f.lives <= 0) f.over = true;
    }
  }
  // A hazard that was hit is gone, splashed; a clip is picked up.
  f.things = f.things.filter((t) => !t.hit);
  return !f.over;
}
