import {
  BALL,
  BAR,
  BODY,
  BODY_UP,
  GROUND,
  HEAD,
  HEAD_UP,
  KICK,
  LEVELS,
  MATCH,
  MOUTH,
  MOVEMENT,
  NET,
  PHYSICS,
  POST,
  W
} from './config';

type Direction = 1 | -1;
type Body = { x: number; y: number; vx: number; vy: number };
type Ball = Body & { angle: number; spin: number };
export type Player = Body & {
  dir: Direction;
  kick: number;
  struck: boolean;
  chip: boolean;
  cooldown: number;
  land: number;
  stride: number;
};
/** `chip` with a kick gives a steep, short ball that clears a defender standing close. */
export type Input = { x: number; jump: boolean; kick: boolean; chip?: boolean };
export type Pose = 'idle' | 'run' | 'jump' | 'fall' | 'land' | 'windup' | 'contact' | 'follow-through' | 'recovery';
export type State = {
  p: Player;
  c: Player;
  b: Ball;
  score: number;
  cpu: number;
  goal: number;
  last: Direction;
  t: number;
  time: number;
  over: boolean;
  /** Level at full time: play goes on and the next goal wins. */
  golden: boolean;
  /** Index into LEVELS: how good the CPU is. */
  level: 0 | 1 | 2;
  /** A chipped ball passes over both players until it starts to fall. */
  lob: boolean;
  impact: { x: number; y: number; dir: Direction; age: number; power: number };
  net: { side: Direction; age: number; power: number };
  /** The CPU decides only every few ticks, which gives it a human reaction delay. */
  brain: { wait: number; input: Input };
  mark: { x: number; y: number } | null;
  still: number;
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const pitchMin = MOUTH + HEAD,
  pitchMax = W - pitchMin;
const pitchX = (x: number) => clamp(x, pitchMin, pitchMax);
const player = (x: number, dir: Direction): Player => ({
  x,
  y: GROUND,
  dir,
  vx: 0,
  vy: 0,
  kick: -1,
  struck: false,
  chip: false,
  cooldown: 0,
  land: 0,
  stride: 0
});

export function kickoff(s?: State): State {
  const positions = {
    p: player(68, 1),
    c: player(W - 68, -1),
    b: { x: W / 2, y: 37, vx: 0, vy: 0, angle: 0, spin: 0 },
    mark: null,
    still: 0,
    goal: 0,
    lob: false,
    impact: { x: 0, y: 0, dir: -1 as const, age: Infinity, power: 0 },
    net: { side: -1 as Direction, age: Infinity, power: 0 },
    brain: { wait: 0, input: { x: 0, jump: false, kick: false } }
  };
  return s
    ? Object.assign(s, positions)
    : {
        ...positions,
        score: 0,
        cpu: 0,
        last: -1,
        t: 0,
        time: MATCH.duration,
        over: false,
        golden: false,
        level: 1
      };
}

export function pose(o: Player): Pose {
  if (o.kick >= 0) {
    if (o.kick < KICK.contact) return 'windup';
    if (o.kick < KICK.contact + KICK.contactHold) return 'contact';
    if (o.kick < KICK.followThrough) return 'follow-through';
    return 'recovery';
  }
  if (o.y < GROUND) return o.vy < 0 ? 'jump' : 'fall';
  if (o.land > 0) return 'land';
  return Math.abs(o.vx) > 5 ? 'run' : 'idle';
}

/** Returns true during the active swing until it connects. */
function move(o: Player, input: Input, speed: number, dt: number) {
  const grounded = o.y >= GROUND;
  const target = clamp(input.x, -1, 1) * speed;
  const rate = (target ? MOVEMENT.acceleration : MOVEMENT.braking) * (grounded ? 1 : MOVEMENT.airControl);
  o.vx += clamp(target - o.vx, -rate * dt, rate * dt);
  if (input.x) o.dir = input.x > 0 ? 1 : -1;
  if (input.jump && grounded) o.vy = -MOVEMENT.jumpSpeed;
  o.vy += MOVEMENT.gravity * dt;
  const nextX = o.x + o.vx * dt;
  o.x = pitchX(nextX);
  if (o.x !== nextX) o.vx = 0;
  o.y = Math.min(GROUND, o.y + o.vy * dt);
  o.land = Math.max(0, o.land - dt);
  if (o.y === GROUND) {
    if (!grounded) o.land = MOVEMENT.landing;
    o.vy = 0;
    o.stride += (Math.abs(o.vx) * dt) / MOVEMENT.stride;
  }
  o.cooldown = Math.max(0, o.cooldown - dt);
  if (o.kick < 0 && input.kick && !o.cooldown) {
    o.kick = 0;
    o.struck = false;
    o.chip = !!input.chip;
  }
  if (o.kick < 0) return false;
  const previous = o.kick;
  o.kick += dt;
  if (o.kick >= KICK.duration) o.kick = -1;
  if (previous < KICK.contact && o.kick >= KICK.contact) o.cooldown = KICK.cooldown;
  return !o.struck && o.kick >= KICK.contact && o.kick < KICK.contact + KICK.contactHold;
}

/** Circle contact against a moving player or a stationary rounded crossbar. */
function bounce(b: Ball, x: number, y: number, r: number, restitution: number, vx = 0, vy = 0) {
  const dx = b.x - x,
    dy = b.y - y,
    d = Math.hypot(dx, dy),
    min = r + BALL;
  if (d >= min) return 0;
  const nx = d ? dx / d : 0,
    ny = d ? dy / d : -1;
  b.x = x + nx * min;
  b.y = y + ny * min;
  const approach = (b.vx - vx) * nx + (b.vy - vy) * ny;
  if (approach < 0) {
    b.vx -= (1 + restitution) * approach * nx;
    b.vy -= (1 + restitution) * approach * ny;
  }
  return Math.max(0, -approach);
}

/** After a goal the ball keeps flying into the net, hits the back, then drops. */
function inNet(s: State, dt: number) {
  const { b } = s,
    side = s.last;
  const wall = (side > 0 ? W - MOUTH : MOUTH) + side * (NET.depth - BALL);
  b.vy += PHYSICS.gravity * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.vx *= Math.exp(-NET.drag * dt);
  if ((b.x - wall) * side > 0) {
    b.x = wall;
    b.vx = -b.vx * NET.bounce;
  }
  const roof = BAR + POST + BALL;
  if (b.y < roof) {
    b.y = roof;
    b.vy = Math.abs(b.vy) * NET.bounce;
  }
  if (b.y > GROUND - BALL) {
    b.y = GROUND - BALL;
    b.vy = b.vy > PHYSICS.minBounce ? -b.vy * PHYSICS.groundBounce * 0.5 : 0;
  }
  b.spin = b.vx / BALL;
  b.angle = (b.angle + b.spin * dt) % (2 * Math.PI);
}

function strike(s: State, o: Player, power: number) {
  const { b } = s;
  const fx = o.x + o.dir * KICK.footX,
    fy = o.y - KICK.footY;
  const distance = Math.hypot(b.x - fx, b.y - fy);
  if ((b.x - o.x) * o.dir <= 0 || distance > KICK.reach + BALL) return false;
  const precision = 1 - distance / (KICK.reach + BALL);
  // A chip takes no boost: it must stay a steep, short ball.
  const air = !o.chip && o.y < GROUND;
  const lift = clamp((b.y - fy + BALL) / (2 * BALL), 0, 1);
  // A jump kick has one fixed angle: high enough to rise, low enough to go under the bar.
  const angle = o.chip ? KICK.chipAngle : air ? KICK.airAngle : KICK.lowAngle + (KICK.highAngle - KICK.lowAngle) * lift;
  const swing = KICK.power * power * (0.79 + 0.21 * precision) * (air ? KICK.airBoost : o.chip ? KICK.chipPower : 1);
  // The run adds forward speed only and the jump adds lift only, so a run and a jump together stay under the roof.
  // A chip takes just enough of the run to land ahead of a kicker who keeps running.
  const run =
    (Math.max(0, o.dir * o.vx) / MOVEMENT.speed) * (o.chip ? KICK.chipRun : KICK.runBoost) * KICK.power * power;
  // A ball that comes at the player must not weaken the kick.
  b.vx = o.dir * (Math.cos(angle) * swing + run + Math.max(0, o.dir * b.vx) * 0.13);
  b.vy = -Math.sin(angle) * swing + clamp(b.vy * 0.1, -12, 0) + (air ? Math.min(0, o.vy) * KICK.jumpLift * power : 0);
  const speed = Math.hypot(b.vx, b.vy);
  b.spin = b.vx / BALL;
  o.struck = true;
  s.lob = o.chip;
  o.vx -= o.dir * KICK.recoil;
  Object.assign(s.impact, { x: b.x, y: b.y, dir: o.dir, age: 0, power: speed });
  return true;
}

function ai(c: Player, b: Ball, attack: Direction): Input {
  const dx = (b.x - c.x) * attack;
  const x = attack === 1 ? c.x : W - c.x;
  const vx = b.vx * attack;
  const ahead = x + dx + clamp(vx * KICK.contact, -10, 10);
  const target = ahead < W * 0.48 || (Math.abs(vx) < 18 && b.y > GROUND - 14) ? ahead - 11 : W * 0.26;
  const kick = dx >= 5 && dx < 14 && Math.abs(c.y - 4 - b.y) < 8 && vx > -105;
  return {
    x: kick ? (c.dir === attack ? 0 : attack) : Math.abs(target - x) > 2 ? attack * Math.sign(target - x) : 0,
    jump: Math.abs(dx) < 16 && b.y < c.y - 27 && b.y > c.y - 56 && b.vy > -25,
    kick
  };
}

const demoFinish = 14; // seconds left from which the computer must lead by one
const follow = (dx: number) => (Math.abs(dx) > 2 ? Math.sign(dx) : 0);

/**
 * Attract mode: a close match that the computer wins by one late goal. The score decides how the
 * demo player plays and whether the CPU reacts at once (`sharp`), so the gap stays within one.
 */
export function demo({ p, b, t, time, score, cpu }: State): Input & { sharp: boolean } {
  const want = time < demoFinish ? 1 : 0,
    lead = cpu - score,
    dx = b.x - p.x;
  const kick = p.dir === 1 && dx > 0 && dx < 16 && Math.abs(b.y - GROUND + 5) < 12 && t % 0.035 < MATCH.step;
  // The computer's turn: the player chases every ball and leaves space behind.
  if (lead < want) return { x: dx > 4 ? 1 : dx < -2 ? -1 : 1, jump: false, kick, sharp: true };
  // The computer one up near the end: the player sits deep and does not kick, so the lead holds.
  if (want && lead === want) return { x: follow(dx - 30), jump: false, kick: false, sharp: true };
  // Player behind: a deeper position against a slower CPU. Level: an even contest.
  return {
    x: follow(dx - (b.y > GROUND - 20 ? 4 : lead > want ? 30 : 22)),
    jump: Math.abs(dx) < 14 && b.y < p.y - 27 && b.y > p.y - 50 && b.vy > -25,
    kick,
    sharp: lead === want
  };
}

/** Advance one fixed simulation tick. Rendering and input sampling live outside the rules. */
export function step(s: State, input: Input, dt = MATCH.step, sharp = false): State {
  if (s.over || dt <= 0) return s;
  s.time = Math.max(0, s.time - dt);
  if (!s.time) {
    // Level at full time is golden goal. A lead ends the match, after the celebration of a late goal.
    if (s.score === s.cpu) s.golden = true;
    else if (s.goal <= 0) {
      s.over = true;
      return s;
    }
  }
  s.t += dt;
  s.impact.age += dt;
  s.net.age += dt;
  if (s.goal > 0) {
    inNet(s, dt);
    s.goal -= dt;
    // The goal that ends the match stays in the net.
    if (s.goal <= 0 && (s.time || s.score === s.cpu)) kickoff(s);
    return s;
  }

  const { p, c, b } = s,
    cpu = LEVELS[s.level];
  const pContact = move(p, input, MOVEMENT.speed, dt);
  // `sharp` removes the CPU's reaction delay. The demo uses it.
  if (sharp || (s.brain.wait -= dt) <= 0) {
    s.brain.input = ai(c, b, -1);
    s.brain.wait = cpu.think;
  }
  const cContact = move(c, s.brain.input, cpu.speed, dt);
  const gap = c.x - p.x;
  const spacing = 2 * (BODY + BALL) + 1;
  if (Math.abs(gap) < spacing && Math.abs(p.y - c.y) < 19) {
    const [left, right] = gap >= 0 ? [p, c] : [c, p];
    // Shift the pair together when one side of the separation hits a goal line.
    left.x = clamp((p.x + c.x - spacing) / 2, pitchMin, pitchMax - spacing);
    right.x = left.x + spacing;
    if (left.vx > right.vx) {
      const vx = (left.vx + right.vx) / 2;
      left.vx = right.vx = (left.x === pitchMin && vx < 0) || (right.x === pitchMax && vx > 0) ? 0 : vx;
    }
  }

  b.vy += PHYSICS.gravity * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.vx *= Math.exp(-PHYSICS.airDrag * dt);
  const hitter = pContact && strike(s, p, 1) ? p : cContact && strike(s, c, cpu.power) ? c : null;
  if (b.vy >= 0) s.lob = false;
  for (const o of [p, c]) {
    if (o === hitter || s.lob) continue;
    bounce(b, o.x, o.y - HEAD_UP, HEAD, PHYSICS.playerBounce, o.vx, o.vy);
    bounce(b, o.x, o.y - BODY_UP, BODY, PHYSICS.playerBounce, o.vx, o.vy);
  }

  const frame = Math.max(
    bounce(b, clamp(b.x, 0, MOUTH), BAR, POST, PHYSICS.postBounce),
    bounce(b, clamp(b.x, W - MOUTH, W), BAR, POST, PHYSICS.postBounce)
  );
  if (frame > 30) Object.assign(s.impact, { x: b.x, y: b.y, dir: b.x < W / 2 ? 1 : -1, age: 0, power: frame });
  const side = b.x + BALL <= MOUTH ? -1 : b.x - BALL >= W - MOUTH ? 1 : 0;
  if (side && b.y - BALL >= BAR + POST) {
    if (side > 0) s.score++;
    else s.cpu++;
    s.goal = MATCH.celebration;
    s.last = side;
    Object.assign(s.net, { side, age: 0, power: Math.hypot(b.vx, b.vy) });
    return s;
  }

  if (b.y >= GROUND - BALL) {
    b.y = GROUND - BALL;
    if (b.vy > 0) b.vy = b.vy > PHYSICS.minBounce ? -b.vy * PHYSICS.groundBounce : 0;
    b.vx *= Math.exp(-PHYSICS.rollingDrag * dt);
    if (Math.abs(b.vx) < PHYSICS.stopSpeed) b.vx = 0;
    b.spin = b.vx / BALL;
  } else {
    b.spin += (b.vx / BALL - b.spin) * (4 * dt);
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
  b.angle = (b.angle + b.spin * dt) % (2 * Math.PI);
  const speed = Math.hypot(b.vx, b.vy);
  if (speed > PHYSICS.maxSpeed) {
    b.vx *= PHYSICS.maxSpeed / speed;
    b.vy *= PHYSICS.maxSpeed / speed;
  }
  if (!s.mark || Math.hypot(b.x - s.mark.x, b.y - s.mark.y) > 6) {
    s.mark = { x: b.x, y: b.y };
    s.still = 0;
  } else if ((s.still += dt) >= MATCH.deadBall) kickoff(s);
  return s;
}
