import {
  BALL,
  BODY,
  BODY_UP,
  BUMP,
  DIVE,
  GROUND,
  HAND_UP,
  HEAD,
  HEAD_UP,
  LEVELS,
  MATCH,
  MOVEMENT,
  NET_HALF,
  NET_TOP,
  NET_X,
  PHYSICS,
  SERVE,
  SWING,
  W
} from './config';

/** -1 is the left half (you), 1 the right half (the CPU). */
export type Side = -1 | 1;
type Body = { x: number; y: number; vx: number; vy: number };
export type Ball = Body & { angle: number };
export type Player = Body & {
  side: Side;
  dir: Side;
  swing: number;
  struck: boolean;
  set: boolean;
  cooldown: number;
  land: number;
  stride: number;
  bump: number;
  /** Seconds left of a dive. */
  dive: number;
};
/** `set` with a hit pops the ball straight up, to spike it yourself. */
export type Input = { x: number; jump: boolean; hit: boolean; set?: boolean; dive?: boolean };
export type Pose = 'idle' | 'run' | 'jump' | 'land' | 'spike' | 'set' | 'bump' | 'dive';
export type State = {
  p: Player;
  c: Player;
  b: Ball;
  score: number;
  cpu: number;
  target: number;
  level: 0 | 1 | 2;
  over: boolean;
  t: number;
  /** The half the ball is over, and how many touches that half has used. */
  side: Side;
  touches: number;
  /** Seconds left of the pause after a point, and who won it. */
  rally: number;
  last: Side;
  /** Seconds the server holds the ball before the toss. */
  hold: number;
  impact: { x: number; y: number; age: number; spike: boolean };
  /** Sand puffs where a player lands or dives, or the ball hits the sand. */
  dust: { x: number; age: number }[];
  /** The CPU decides only every few ticks, which gives it a human reaction delay. */
  brain: { wait: number; input: Input };
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const EDGE = 6 + BODY;
const range = (side: Side) =>
  side < 0 ? [EDGE, NET_X - NET_HALF - BODY - 2] : [NET_X + NET_HALF + BODY + 2, W - EDGE];
const player = (side: Side): Player => ({
  x: side < 0 ? SERVE.base : W - SERVE.base,
  y: GROUND,
  vx: 0,
  vy: 0,
  side,
  dir: -side as Side,
  swing: -1,
  struck: false,
  set: false,
  cooldown: 0,
  land: 0,
  stride: 0,
  bump: 0,
  dive: 0
});

/** Both players back to the baseline, and `server` holds the ball for the toss. */
export function serve(s: State, server: Side) {
  Object.assign(s, {
    p: player(-1),
    c: player(1),
    side: server,
    touches: 0,
    rally: 0,
    hold: MATCH.toss,
    impact: { x: 0, y: 0, age: Infinity, spike: false },
    dust: []
  });
  holdBall(s, server);
}

/** A new match to `target` points against the CPU at `level`. The demo keeps the defaults. */
export function newMatch(target: number = MATCH.target, level: 0 | 1 | 2 = 1): State {
  const s = {
    score: 0,
    cpu: 0,
    target: clamp(target, MATCH.minTarget, MATCH.maxTarget),
    level,
    over: false,
    t: 0,
    last: -1,
    b: { x: 0, y: 0, vx: 0, vy: 0, angle: 0 },
    brain: { wait: 0, input: { x: 0, jump: false, hit: false } }
  } as unknown as State;
  serve(s, -1);
  return s;
}

function holdBall(s: State, server: Side) {
  const o = server < 0 ? s.p : s.c;
  Object.assign(s.b, { x: o.x - server * 6, y: o.y - SERVE.height, vx: 0, vy: 0 });
}

export const won = (s: State) => Math.max(s.score, s.cpu) >= s.target;

export function pose(o: Player): Pose {
  if (o.dive > 0) return 'dive';
  if (o.swing >= 0) {
    if (o.y >= GROUND || o.set) return 'set';
    // The spike frame is the follow-through: the hands stay up, where the hit lands, until it lands or misses.
    return o.struck || o.swing >= SWING.contact + SWING.contactHold ? 'spike' : 'jump';
  }
  if (o.y < GROUND) return 'jump';
  if (o.land > 0) return 'land';
  if (o.bump > 0) return 'bump';
  return Math.abs(o.vx) > 5 ? 'run' : 'idle';
}

/** Returns true during the part of the swing that can hit, until it connects. */
function move(o: Player, input: Input, speed: number, dt: number, dust: State['dust']) {
  const grounded = o.y >= GROUND;
  let [min = 0, max = W] = range(o.side);
  // A diver's arms reach well past the body, so a dive stops short of the net.
  const reach = 14;
  if (o.dive > 0 && o.dir !== o.side && o.side < 0) max -= reach;
  else if (o.dive > 0 && o.dir !== o.side) min += reach;
  const roomToNet = Math.abs(o.x - NET_X) > NET_HALF + BODY + 2 + reach + 2;
  if (o.dive > 0) {
    // No control during a dive: the player slides to a stop on the sand.
    if ((o.dive -= dt) <= 0) o.cooldown = DIVE.cooldown;
    if (grounded) o.vx *= Math.exp(-DIVE.slide * dt);
  } else {
    const target = clamp(input.x, -1, 1) * speed;
    const rate = (target ? MOVEMENT.acceleration : MOVEMENT.braking) * (grounded ? 1 : MOVEMENT.airControl);
    o.vx += clamp(target - o.vx, -rate * dt, rate * dt);
    // A swing faces the net, where the hit sends the ball.
    if (input.x && o.swing < 0) o.dir = input.x > 0 ? 1 : -1;
    if (input.dive && grounded && o.swing < 0 && !o.cooldown && (roomToNet || o.dir === o.side)) {
      o.dive = DIVE.duration;
      o.vx = o.dir * DIVE.speed;
      o.vy = -DIVE.hop;
      dust.push({ x: o.x, age: 0 });
    } else if (input.jump && grounded) o.vy = -MOVEMENT.jumpSpeed;
  }
  o.vy += MOVEMENT.gravity * dt;
  const nextX = o.x + o.vx * dt;
  o.x = clamp(nextX, min, max);
  if (o.x !== nextX) o.vx = 0;
  o.y = Math.min(GROUND, o.y + o.vy * dt);
  o.land = Math.max(0, o.land - dt);
  if (o.y === GROUND) {
    if (!grounded) {
      o.land = o.dive > 0 ? 0 : MOVEMENT.landing;
      dust.push({ x: o.x, age: 0 });
    }
    o.vy = 0;
    o.stride += (Math.abs(o.vx) * dt) / MOVEMENT.stride;
  }
  o.cooldown = Math.max(0, o.cooldown - dt);
  o.bump = Math.max(0, o.bump - dt);
  if (o.swing < 0 && input.hit && !o.cooldown && o.dive <= 0) {
    o.swing = 0;
    o.dir = -o.side as Side;
    o.struck = false;
    o.set = !!input.set;
  }
  if (o.swing < 0) return false;
  const previous = o.swing;
  o.swing += dt;
  if (o.swing >= SWING.duration) o.swing = -1;
  if (previous < SWING.contact && o.swing >= SWING.contact) o.cooldown = SWING.cooldown;
  return !o.struck && o.swing >= SWING.contact && o.swing < SWING.contact + SWING.contactHold;
}

function point(s: State, winner: Side) {
  if (s.rally > 0) return;
  if (winner < 0) s.score++;
  else s.cpu++;
  s.rally = MATCH.celebration;
  s.last = winner;
}

/** One more touch for `side`. A fourth touch in a row loses the point. */
function touch(s: State, side: Side) {
  if (s.side !== side) {
    s.side = side;
    s.touches = 0;
  }
  if (++s.touches > MATCH.touches) point(s, -side as Side);
}

/** A ball that lands on a head or a body pops up, leaning toward the net. A dig (off a dive) goes up high. */
function bump(s: State, o: Player, x: number, y: number, r: number, dig = false) {
  const { b } = s;
  const dx = b.x - x,
    dy = b.y - y,
    d = Math.hypot(dx, dy),
    min = r + BALL;
  if (d >= min || o.bump > 0) return false;
  const nx = d ? dx / d : 0,
    ny = d ? dy / d : -1;
  b.x = x + nx * min;
  b.y = Math.min(y + ny * min, GROUND - BALL - 1);
  b.vx = dig ? -o.side * BUMP.lean * 1.3 : clamp(nx * BUMP.aim - o.side * BUMP.lean + o.vx * BUMP.carry, -170, 170);
  b.vy = dig ? -DIVE.lift : -BUMP.lift + Math.min(0, o.vy) * 0.3;
  o.bump = BUMP.cooldown;
  touch(s, o.side);
  Object.assign(s.impact, { x: b.x, y: b.y, age: 0, spike: false });
  return true;
}

function strike(s: State, o: Player, power: number) {
  const { b } = s;
  const hx = o.x + o.dir * 3,
    hy = o.y - HAND_UP;
  if (Math.hypot(b.x - hx, b.y - hy) > SWING.reach + BALL) return false;
  const spike = !o.set && o.y < GROUND - 6 && b.y < NET_TOP + 4;
  const kind = o.set ? SWING.set : spike ? SWING.spike : SWING.drive;
  const toward = -o.side;
  b.vx = toward * kind.vx * power;
  b.vy = kind.vy * power;
  o.struck = true;
  o.bump = BUMP.cooldown;
  touch(s, o.side);
  Object.assign(s.impact, { x: b.x, y: b.y, age: 0, spike });
  return true;
}

/** Where the ball comes down to height `y`, ignoring drag, folded off the side walls. */
export function landing(b: Ball, y: number) {
  const g = PHYSICS.gravity,
    disc = b.vy * b.vy + 2 * g * (y - b.y);
  const t = disc < 0 ? 0 : Math.max(0, (-b.vy + Math.sqrt(disc)) / g);
  let x = b.x + b.vx * t;
  for (let i = 0; i < 3; i++) {
    if (x < BALL) x = 2 * BALL - x;
    else if (x > W - BALL) x = 2 * (W - BALL) - x;
  }
  return x;
}

function ai(o: Player, b: Ball, s: State): Input {
  const side = o.side,
    toward = -side;
  const lx = landing(b, GROUND - HEAD_UP - HEAD);
  const mine = (lx - NET_X) * side > 0;
  // Behind the ball as seen from the net, so the bump carries it over.
  const tx = mine ? lx - toward * 5 : side > 0 ? W * 0.72 : W * 0.28;
  const nearNet = Math.abs(b.x - NET_X) < 36 && (b.x - NET_X) * side > 0;
  const dx = Math.abs(b.x - o.x);
  const reach = Math.hypot(b.x - (o.x + toward * 3), b.y - (o.y - HAND_UP)) < SWING.reach + BALL;
  // Dives for a low ball that will land a few steps away: too far to run to in time.
  const low = landing(b, GROUND - 6),
    gap = low - o.x;
  const dive = s.rally <= 0 && mine && b.vy > 0 && b.y > GROUND - 40 && Math.abs(gap) > 14 && Math.abs(gap) < 40;
  return {
    x: dive ? Math.sign(gap) : Math.abs(tx - o.x) > 2 ? Math.sign(tx - o.x) : 0,
    dive,
    jump: s.rally <= 0 && nearNet && dx < 14 && b.y < o.y - 34 && b.y > o.y - 70 && b.vy > -70,
    // Swings at a falling ball in reach: a spike in the air, a drive from the sand.
    hit: s.rally <= 0 && reach && (o.y < GROUND - 4 || b.vy > 0)
  };
}

/** Attract mode: the CPU plays both sides. */
export const demo = (s: State): Input => ai(s.p, s.b, s);

/** Advance one fixed simulation tick. Rendering and input sampling live outside the rules. */
export function step(s: State, input: Input, dt = MATCH.step, sharp = false): State {
  if (s.over || dt <= 0) return s;
  s.t += dt;
  s.impact.age += dt;
  s.dust.forEach((d) => (d.age += dt));
  if (s.dust[0] && s.dust[0].age > 0.45) s.dust.shift();
  const { p, c, b } = s,
    cpu = LEVELS[s.level];
  const pHit = move(p, input, MOVEMENT.speed, dt, s.dust);
  // `sharp` removes the CPU's reaction delay. The demo uses it.
  if (sharp || (s.brain.wait -= dt) <= 0) {
    s.brain.input = ai(c, b, s);
    s.brain.wait = cpu.think;
  }
  const cHit = move(c, s.brain.input, cpu.speed, dt, s.dust);

  if (s.hold > 0) {
    holdBall(s, s.side);
    if ((s.hold -= dt) <= 0) {
      b.vx = -s.side * SERVE.vx;
      b.vy = SERVE.vy;
      s.touches = 1;
    }
    return s;
  }

  const live = s.rally <= 0;
  const prevX = b.x;
  b.vy += PHYSICS.gravity * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.vx *= Math.exp(-PHYSICS.airDrag * dt);

  if (live) {
    const hitter = pHit && strike(s, p, 1) ? p : cHit && strike(s, c, cpu.power) ? c : null;
    for (const o of [p, c]) {
      if (o === hitter) continue;
      if (o.dive > 0) bump(s, o, o.x + o.dir * DIVE.reach, o.y - 4, 6, true);
      else if (!bump(s, o, o.x, o.y - HEAD_UP, HEAD)) bump(s, o, o.x, o.y - BODY_UP, BODY);
    }
  }

  // The net: a post from the sand up to a rounded top.
  if (b.y > NET_TOP && Math.abs(b.x - NET_X) < BALL + NET_HALF) {
    const from = Math.sign(prevX - NET_X) || -Math.sign(b.vx) || 1;
    b.x = NET_X + from * (BALL + NET_HALF);
    if (b.vx * from < 0) b.vx = -b.vx * PHYSICS.netBounce;
  } else {
    const dx = b.x - NET_X,
      dy = b.y - NET_TOP,
      d = Math.hypot(dx, dy),
      min = BALL + NET_HALF + 0.5;
    if (d < min) {
      const nx = d ? dx / d : 0,
        ny = d ? dy / d : -1;
      b.x = NET_X + nx * min;
      b.y = NET_TOP + ny * min;
      const approach = b.vx * nx + b.vy * ny;
      if (approach < 0) {
        b.vx -= (1 + PHYSICS.netBounce) * approach * nx;
        b.vy -= (1 + PHYSICS.netBounce) * approach * ny;
      }
    }
  }

  if (b.y < BALL) {
    b.y = BALL;
    b.vy = Math.abs(b.vy) * PHYSICS.wallBounce;
  }
  if (b.x < BALL) {
    b.x = BALL;
    b.vx = Math.abs(b.vx) * PHYSICS.wallBounce;
  }
  if (b.x > W - BALL) {
    b.x = W - BALL;
    b.vx = -Math.abs(b.vx) * PHYSICS.wallBounce;
  }

  const over: Side = b.x < NET_X ? -1 : 1;
  if (live && over !== s.side) {
    s.side = over;
    s.touches = 0;
  }

  if (b.y >= GROUND - BALL) {
    b.y = GROUND - BALL;
    // The ball on the sand: the other half wins the point.
    if (live) {
      point(s, -over as Side);
      s.dust.push({ x: b.x, age: 0 });
    }
    if (b.vy > 0) b.vy = b.vy > PHYSICS.minBounce ? -b.vy * PHYSICS.groundBounce : 0;
    b.vx *= Math.exp(-PHYSICS.rollingDrag * dt);
  }
  b.angle = (b.angle + (b.vx / BALL) * dt) % (2 * Math.PI);
  const speed = Math.hypot(b.vx, b.vy);
  if (speed > PHYSICS.maxSpeed) {
    b.vx *= PHYSICS.maxSpeed / speed;
    b.vy *= PHYSICS.maxSpeed / speed;
  }

  if (s.rally > 0 && (s.rally -= dt) <= 0) {
    if (won(s)) s.over = true;
    // The winner of the point serves.
    else serve(s, s.last);
  }
  return s;
}
