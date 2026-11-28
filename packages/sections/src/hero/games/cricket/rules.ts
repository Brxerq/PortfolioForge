import {
  AIMS,
  BALL,
  BOWL,
  DELIVERIES,
  FIELDING,
  HOME,
  LEVELS,
  MATCH,
  OVAL,
  PITCH,
  RUN,
  SHOT,
  SPOTS,
  SWING,
  VIEW,
  WIDE_LINE,
  type Kind
} from './config';

/** The aim: -2 is square left, 0 straight, 2 square right (an index into AIMS, less 2). */
export type Aim = -2 | -1 | 0 | 1 | 2;
/** `swing` is a press. `loft` is held. `aim` is the direction set by the aim keys. */
export type Input = { swing: boolean; loft: boolean; aim: Aim };

/** A touch aim button: one place left or right, through all five, stopping at the ends. */
export const aimStep = (aim: Aim, by: -1 | 1): Aim => Math.max(-2, Math.min(2, aim + by)) as Aim;
/** `play` is the ball in the field, before its result is known. `shot` shows the result. */
export type Phase = 'wait' | 'runup' | 'flight' | 'play' | 'shot' | 'over';
/** What a ball gave, for the aria-live text in the site's language (game.tsx); `text` is the canvas banner. */
export type ResultKind = 'dot' | 'run' | 'runs' | 'four' | 'six' | 'wide' | 'caught' | 'bowled';
export type Result = { text: string; kind: ResultKind; runs: number; out: boolean; legal: boolean; hit: boolean };
/** A plan for one ball, for the demo and the test robots: the timing error in seconds, the aim, the loft, and whether to swing at all. */
export type Brain = { err: number; aim: Aim; loft: boolean; swing: boolean };
/** A point on the ground in field units: the rope is the circle u² + v² = 1. */
export type UV = { u: number; v: number };
/**
 * Where a hit goes and how it ends: its direction, pace, carry and air time (a loft), then the
 * end (`at` seconds after the hit, at (u, v), by fielder `by`) and the runs the batter makes. For
 * `caught`, `runs` is what a dropped catch would give.
 */
export type Plan = {
  du: number;
  dv: number;
  v0: number;
  loft: boolean;
  carry: number;
  air: number;
  end: 'four' | 'six' | 'caught' | 'fielded';
  at: number;
  by: number;
  u: number;
  v: number;
  runs: number;
};
export type State = {
  phase: Phase;
  timer: number;
  t: number;
  seed: number;
  level: 0 | 1 | 2;
  overs: number;
  target: number;
  runs: number;
  wickets: number;
  balls: number;
  over: boolean;
  /** Identity at the striker's end at the start of this ball; completed odd runs exchange the pair. */
  striker: 0 | 1;
  kind: Kind;
  pitch: number;
  line: number;
  bounced: boolean;
  gravity: number;
  /** The ball in metres: x across, y down the pitch, h up. `gone` is out of sight. */
  ball: { x: number; y: number; h: number; vx: number; vy: number; vh: number; spin: number; gone: boolean };
  /** `swing` is the seconds since the swing began, or -1. `angle` is where the shot went, in degrees. */
  bat: { aim: Aim; swing: number; loft: boolean; hit: 'shot' | 'edge' | 'miss' | null; angle: number };
  bowler: { y: number; arm: number; stride: number };
  /** Where the fielders stand for this over, and where they are now. The bowler is fielder 0. `first` is the field the match began with. */
  field: UV[];
  fielders: UV[];
  first: number;
  /** The hit in play, the seconds since it, the result it will give, and the runs the batter is running. */
  plan: Plan | null;
  playT: number;
  pending: Result | null;
  trips: number;
  /** When the ball passed the bat, or -1. A contact is decided once per swing. */
  passed: number;
  decided: boolean;
  /** The last ball's result, how many results there have been, and how many times the bat has met the ball (for sounds and the aria-live text). */
  result: Result | null;
  n: number;
  hits: number;
  /** The results of this over's balls, for the scoreboard. */
  thisOver: string[];
  /** Seconds since the bails flew and since the bat met the ball. */
  bails: number;
  impact: { x: number; y: number; h: number; age: number };
  /** Where the ball last bounced on the pitch, and how long ago. */
  dust: { x: number; y: number; age: number };
  brain: Brain;
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** A seeded random number in [0, 1) (mulberry32). The rules never use Math.random. */
export function rand(s: { seed: number }) {
  let t = (s.seed = (s.seed + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** A point in metres on the screen: x, y, and `k`, the pixels one metre takes there. */
export function project(x: number, y: number, h = 0) {
  const k = VIEW.focal / Math.max(1, y + VIEW.back);
  return { x: VIEW.cx + x * k, y: VIEW.horizon + (VIEW.drop / VIEW.focal - h) * k, k };
}
export const toWorld = (p: UV) => ({ x: p.u * OVAL.a, y: OVAL.cy + p.v * OVAL.b });
export const toField = (x: number, y: number): UV => ({ u: x / OVAL.a, v: (y - OVAL.cy) / OVAL.b });

const KINDS = Object.keys(DELIVERIES) as Kind[];
function pickKind(s: State): Kind {
  const mix = LEVELS[s.level]!.mix,
    total = mix.reduce((a, b) => a + b, 0);
  let r = rand(s) * total;
  for (let i = 0; i < KINDS.length; i++) if ((r -= mix[i]!) < 0) return KINDS[i]!;
  return 'good';
}

export const pace = (s: State) => LEVELS[s.level]!.pace * DELIVERIES[s.kind].pace;
/** A straight ball that is missed hits the stumps. A wide misses them, and a bouncer goes over. */
export const straight = (s: State) => s.kind !== 'wide' && s.kind !== 'bouncer';
/** The pitch mark shows for the last part of the run-up (sooner on Easy), and until the ball bounces. */
export const cue = (s: State) =>
  (s.phase === 'runup' && s.timer <= LEVELS[s.level]!.cue) || (s.phase === 'flight' && !s.bounced);

/** Seconds until the ball reaches the bat, or Infinity when it is not on its way. */
export function arrival(s: State) {
  const { ball: b } = s,
    speed = Math.abs(b.vy),
    at = PITCH.reach;
  if (s.phase === 'runup') {
    const v = pace(s);
    return s.timer + (BOWL.release - s.pitch) / v + (s.pitch - at) / (v * BOWL.keep);
  }
  if (s.phase !== 'flight' || !speed || b.y < at) return Infinity;
  return s.bounced ? (b.y - at) / speed : (b.y - s.pitch) / speed + (s.pitch - at) / (speed * BOWL.keep);
}

/** Where a hit ball is `t` seconds after the bat, in field units, and its height in metres. */
export function ballAt(p: Plan, t: number) {
  let r: number,
    h = 0;
  if (p.loft && t < p.air) {
    const k = t / p.air;
    r = p.carry * k;
    h = 4 * SHOT.peak * (p.carry / SHOT.carry) * k * (1 - k);
  } else {
    const roll = p.loft ? (p.carry / p.air) * SHOT.roll : p.v0,
      since = p.loft ? t - p.air : t;
    r = (p.loft ? p.carry : 0) + (roll / SHOT.drag) * (1 - Math.exp(-SHOT.drag * since));
  }
  return { u: HOME.u + p.du * r, v: HOME.v + p.dv * r, h };
}

/**
 * Works out a hit against the field: `angle` in degrees from straight, `q` the shot's quality
 * from 0 to 1. The ball runs until it crosses the rope (four, or six on the full) or a fielder
 * gets to it: every fielder can cover FIELDING.speed a second after a short wait (less under a
 * high ball). Pure: no
 * randomness, so the demo and the robots can try a shot before they play it.
 */
export function resolve(fielders: UV[], angle: number, q: number, loft: boolean): Plan {
  const a = (angle * Math.PI) / 180,
    power = (least: number) => least + (1 - least) * q;
  // The rope is nearer square than straight, so a square loft carries less: a six is as hard either way.
  const carry = loft ? SHOT.carry * power(SHOT.short) * (1 - SHOT.square * Math.abs(Math.sin(a))) : 0;
  const p: Plan = {
    du: Math.sin(a),
    dv: Math.cos(a),
    v0: SHOT.speed * power(SHOT.weak),
    loft,
    carry,
    air: SHOT.air[0]! + SHOT.air[1]! * carry,
    end: 'fielded',
    at: 12,
    by: 0,
    u: 0,
    v: 0,
    runs: 0
  };
  const nearest = (b: UV) => {
    let by = 0,
      best = Infinity;
    fielders.forEach((f, i) => {
      const d = Math.hypot(f.u - b.u, f.v - b.v);
      if (d < best) {
        best = d;
        by = i;
      }
    });
    return { by, best };
  };
  for (let t = 1 / 60; t < 12; t += 1 / 60) {
    const b = ballAt(p, t),
      flying = loft && t < p.air,
      { by, best } = nearest(b);
    const over = b.u * b.u + b.v * b.v >= 1;
    if (!over && flying && b.h > FIELDING.hands) continue;
    if (
      !over &&
      best >
        (flying ? FIELDING.catchReach : FIELDING.reach) +
          (flying ? FIELDING.under : FIELDING.speed) * Math.max(0, t - FIELDING.react)
    )
      continue;
    Object.assign(p, {
      end: over ? (flying ? 'six' : 'four') : flying ? 'caught' : 'fielded',
      at: t,
      by,
      u: b.u,
      v: b.v
    });
    break;
  }
  // The batter runs until the throw is back at the stumps.
  const back = p.at + FIELDING.pick + Math.hypot(p.u - HOME.u, p.v - HOME.v) / FIELDING.throw;
  p.runs = p.end === 'four' ? 4 : p.end === 'six' ? 6 : clamp(Math.floor((back - RUN.delay) / RUN.trip), 0, 3);
  return p;
}

/** The aim that scores most against this field for a shot of quality `q`. A likely catch counts as a loss. */
export function bestAim(s: State, loft: boolean, q = 0.8): Aim {
  let best: Aim = 0,
    most = -Infinity;
  for (const aim of [0, -1, 1, -2, 2] as const) {
    const p = resolve(s.field, AIMS[aim + 2]!, q, loft),
      worth = p.end === 'caught' ? -4 : p.runs;
    if (worth > most) {
      most = worth;
      best = aim;
    }
  }
  return best;
}

/**
 * Where the batter is while running after a hit: x and y in metres, whether they run away from
 * the camera, and whether they are still running. Each run goes from one crease to the other.
 */
export function runner(s: State, other = false) {
  const live = s.phase === 'play' || s.phase === 'shot',
    trips = live ? s.trips : 0;
  const p = clamp((s.playT - RUN.delay) / RUN.trip, 0, trips),
    leg = Math.floor(p),
    part = p - leg;
  const running = p > 0 && p < trips,
    far = leg % 2 === 1;
  const y = (far ? 1 - part : part) * PITCH.length;
  return {
    x: p > 0 ? RUN.lane * (other ? -1 : 1) : other ? 1.8 : PITCH.batter,
    y: other ? PITCH.length - y : y,
    away: other ? far : !far,
    running,
    p,
    id: other ? 1 - s.striker : s.striker
  };
}

function nextBall(s: State) {
  if (s.trips % 2 && !s.result?.out) s.striker = (1 - s.striker) as 0 | 1;
  s.phase = 'wait';
  s.timer = MATCH.wait;
  if (s.balls % MATCH.perOver === 0 && s.result?.legal) s.thisOver = [];
  // The bowler sets a new field each over. He fields too, from where his follow-through ends.
  const lv = LEVELS[s.level]!,
    spots = lv.fields[(s.first + Math.floor(s.balls / MATCH.perOver)) % lv.fields.length]!;
  s.field = [toField(0.5, BOWL.release - 2), ...spots.map((name) => toField(SPOTS[name][0], SPOTS[name][1]))];
  s.fielders = s.field.map((f) => ({ ...f }));
  s.kind = pickKind(s);
  const d = DELIVERIES[s.kind];
  s.pitch = d.pitch + (rand(s) * 2 - 1) * d.spread;
  s.line = s.kind === 'wide' ? WIDE_LINE : PITCH.line + (rand(s) - 0.5) * 0.3;
  s.bounced = false;
  s.passed = -1;
  s.decided = false;
  s.plan = s.pending = null;
  s.playT = s.trips = 0;
  s.bat = { aim: s.bat?.aim ?? 0, swing: -1, loft: false, hit: null, angle: 0 };
  s.bowler = { y: BOWL.from, arm: 0, stride: 0 };
  Object.assign(s.ball, { x: 0.8, y: BOWL.from, h: BOWL.height, vx: 0, vy: 0, vh: 0, gone: false });
  s.bails = Infinity;
  s.impact.age = Infinity;
  // The demo's plan: mostly at the best gap, a timing error up to 0.1 s either way (small ones are likelier), a loft now and then.
  const loft = rand(s) < 0.25,
    smart = rand(s) < 0.75,
    any = Math.floor(rand(s) * 5) - 2;
  s.brain = {
    err: (rand(s) - rand(s)) * 0.1,
    loft,
    aim: smart ? bestAim(s, loft) : (any as Aim),
    swing: s.kind !== 'wide'
  };
}

export function newMatch(level: 0 | 1 | 2 = 1, overs: number = MATCH.overs, seed = 1): State {
  overs = clamp(Math.round(overs), MATCH.minOvers, MATCH.maxOvers);
  const s = {
    t: 0,
    seed: seed | 0,
    level,
    overs,
    target: overs * LEVELS[level]!.rate,
    runs: 0,
    wickets: 0,
    balls: 0,
    over: false,
    striker: 0,
    gravity: 0,
    result: null,
    n: 0,
    hits: 0,
    thisOver: [],
    ball: { x: 0, y: 0, h: 0, vx: 0, vy: 0, vh: 0, spin: 0, gone: false },
    impact: { x: 0, y: 0, h: 0, age: Infinity },
    dust: { x: 0, y: 0, age: Infinity }
  } as unknown as State;
  s.first = Math.floor(rand(s) * LEVELS[level]!.fields.length);
  nextBall(s);
  return s;
}

export const maxBalls = (s: State) => s.overs * MATCH.perOver;
export const ballsLeft = (s: State) => maxBalls(s) - s.balls;
export const won = (s: State) => s.runs >= s.target;

const SHORT: Record<string, string> = {
  FOUR: '4',
  SIX: '6',
  'Dot ball': '0',
  'Wide +1': 'wd',
  '1 run': '1',
  '2 runs': '2',
  '3 runs': '3'
};
function finish(s: State, result: Result) {
  s.result = result;
  s.pending = null;
  s.n++;
  s.runs += result.runs;
  if (result.out) s.wickets++;
  if (result.legal) s.balls++;
  s.thisOver.push(SHORT[result.text] ?? 'W');
  s.phase = 'shot';
  // The result stays up until the batter is home.
  s.timer = Math.max(MATCH.result, RUN.delay + s.trips * RUN.trip - s.playT + 0.4);
}

// The canvas banner stays Latin: the pixel font has Latin letters only. The aria-live text uses `kind`.
const TEXT = ['Dot ball', '1 run', '2 runs', '3 runs', 'FOUR', '', 'SIX'];
const KIND: ResultKind[] = ['dot', 'run', 'runs', 'runs', 'four', 'runs', 'six'];
const scored = (runs: number): Result => ({
  text: TEXT[runs]!,
  kind: KIND[runs]!,
  runs,
  out: false,
  legal: true,
  hit: true
});
const caught: Result = { text: 'OUT - caught', kind: 'caught', runs: 0, out: true, legal: true, hit: true };

/** The bat reaches the ball's line `err` seconds late (negative is early). Timing and the aim pick where it goes. */
function decide(s: State, err: number) {
  s.decided = true;
  const lv = LEVELS[s.level]!,
    bat = s.bat,
    b = s.ball,
    a = Math.abs(err) / lv.window;
  if (s.kind === 'wide' || a > 1) {
    bat.hit = 'miss';
    return;
  }
  s.hits++;
  s.playT = 0;
  Object.assign(s.impact, { x: b.x, y: b.y, h: b.h, age: 0 });
  if (1 - a < SHOT.edge) {
    // A thick edge flies past the keeper: caught behind now and then, a single or nothing otherwise.
    bat.hit = 'edge';
    Object.assign(b, { vx: (rand(s) < 0.5 ? -1 : 1) * (2 + rand(s) * 3), vy: -14, vh: 2.5 });
    if (rand(s) < lv.edge) return finish(s, caught);
    s.trips = rand(s) < 0.4 ? 1 : 0;
    return finish(s, scored(s.trips));
  }
  bat.hit = 'shot';
  // Early pulls the ball to the left, late slices it to the right.
  bat.angle = AIMS[bat.aim + 2]! + Math.sign(err) * a * SHOT.turn + (rand(s) * 2 - 1) * SHOT.noise;
  const plan = (s.plan = resolve(s.field, bat.angle, Math.min(1, (1 - a) / (1 - SHOT.sweet)), bat.loft));
  // A catch is held most of the time. A dropped one is fielded where it fell.
  if (plan.end === 'caught' && rand(s) >= lv.hold) plan.end = 'fielded';
  s.trips = plan.end === 'fielded' ? plan.runs : 0;
  s.pending = plan.end === 'caught' ? caught : scored(plan.runs);
  s.phase = 'play';
}

/** The bat is beaten: the ball reaches the stumps. */
function beaten(s: State) {
  if (s.kind === 'wide') finish(s, { text: 'Wide +1', kind: 'wide', runs: 1, out: false, legal: false, hit: false });
  else if (straight(s)) {
    s.bails = 0;
    Object.assign(s.ball, { vy: 0, vh: 0, h: Math.min(s.ball.h, PITCH.stumpH) });
    finish(s, { text: 'OUT - bowled', kind: 'bowled', runs: 0, out: true, legal: true, hit: false });
  } else finish(s, { ...scored(0), hit: false });
}

/** The ball on its own: the delivery, a miss going through to the keeper, an edge. */
function fly(s: State, dt: number) {
  const b = s.ball;
  if (b.gone) return;
  b.vh -= s.gravity * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.h += b.vh * dt;
  b.spin += Math.abs(b.vy) * dt;
  // Past the stumps it is in the keeper's gloves, behind the camera.
  if (b.y < PITCH.stumps - 2.5) b.gone = true;
  if (b.h > BALL) return;
  b.h = BALL;
  if (s.phase === 'flight' && !s.bounced) {
    // The bounce: the pitch takes some pace, and the ball rises to its height at the bat.
    s.bounced = true;
    Object.assign(s.dust, { x: b.x, y: b.y, age: 0 });
    s.gravity = BOWL.gravity;
    b.vy *= BOWL.keep;
    const t = (s.pitch - PITCH.reach) / Math.abs(b.vy);
    b.vh = (DELIVERIES[s.kind].height - BALL + 0.5 * BOWL.gravity * t * t) / t;
    return;
  }
  b.vh = b.vh < -1.5 ? -b.vh * BOWL.settle : 0;
}

/** The ball in the field: along its plan, then in the fielder's hands, then thrown back to the stumps. */
function field(s: State, plan: Plan) {
  const b = s.ball,
    t = s.playT,
    chaser = s.fielders[plan.by]!,
    from = s.field[plan.by]!;
  // The nearest fielder runs for the ball. He is there by `plan.at` when he fields or catches it.
  const gap = Math.hypot(plan.u - from.u, plan.v - from.v),
    run = Math.min(gap, FIELDING.speed * Math.max(0, t - FIELDING.react));
  chaser.u = from.u + ((plan.u - from.u) * run) / (gap || 1);
  chaser.v = from.v + ((plan.v - from.v) * run) / (gap || 1);
  let at = ballAt(plan, t),
    h = at.h;
  const held = t >= plan.at && (plan.end === 'fielded' || plan.end === 'caught');
  if (held) {
    const back = Math.hypot(plan.u - HOME.u, plan.v - HOME.v) / FIELDING.throw,
      k = plan.end === 'caught' ? 0 : clamp((t - plan.at - FIELDING.pick) / back, 0, 1);
    at = { u: plan.u + (HOME.u - plan.u) * k, v: plan.v + (HOME.v - plan.v) * k, h: 0 };
    // A catch that went down (a lofted ball fielded before it landed) lies at the fielder's feet until he picks it up.
    h = k === 0 && plan.end === 'fielded' && plan.loft && plan.at < plan.air ? BALL : 1.3 + 14 * back * k * (1 - k);
  }
  const w = toWorld(at);
  b.spin += Math.hypot(w.x - b.x, w.y - b.y);
  Object.assign(b, { x: w.x, y: w.y, h: Math.max(BALL, h) });
  // A boundary is out of sight soon after the rope: into the crowd, or under the boards. A throw is out of sight when it is back.
  const home =
    plan.end === 'fielded' &&
    t >= plan.at + FIELDING.pick + Math.hypot(plan.u - HOME.u, plan.v - HOME.v) / FIELDING.throw;
  b.gone = held ? home : t > plan.at + (plan.end === 'six' ? 0.5 : 0.15);
}

/** The demo, or a test robot: aims, then swings so the bat is `plan.err` seconds late. */
export function bot(s: State, plan: Brain): Input {
  const swing =
    plan.swing && s.phase === 'flight' && s.bat.swing < 0 && s.passed < 0 && arrival(s) <= SWING.contact - plan.err;
  return { swing, loft: plan.loft, aim: plan.aim };
}
export const demo = (s: State): Input => bot(s, s.brain);

/** Advance one fixed simulation tick. Rendering and input sampling live outside the rules. */
export function step(s: State, input: Input, dt = MATCH.step): State {
  if (s.over || dt <= 0) return s;
  s.t += dt;
  s.impact.age += dt;
  s.bails += dt;
  s.dust.age += dt;
  const { bat, bowler, ball: b } = s;
  const ready = s.phase === 'wait' || s.phase === 'runup' || s.phase === 'flight';
  if (ready && bat.swing < 0) bat.aim = input.aim;
  if (s.phase === 'flight' && bat.swing < 0 && input.swing && !s.decided) {
    bat.swing = 0;
    bat.loft = input.loft;
  }

  if (s.phase === 'wait') {
    if ((s.timer -= dt) <= 0) {
      s.phase = 'runup';
      s.timer = MATCH.runup;
    }
    return s;
  }
  if (s.phase === 'runup') {
    const elapsed = MATCH.runup - s.timer,
      y = BOWL.from + (BOWL.release + 0.3 - BOWL.from) * (elapsed / MATCH.runup);
    bowler.stride += Math.abs(y - bowler.y);
    bowler.y = y;
    // A slower ball comes from a slower arm: the cue to wait for it.
    const arm = s.kind === 'slower' ? 0.5 : 0.25;
    bowler.arm = clamp((elapsed - (MATCH.runup - arm)) / arm, 0, 1);
    Object.assign(b, { x: 0.8, y: bowler.y, h: 1.2 + bowler.arm * (BOWL.height - 1.2) });
    if ((s.timer -= dt) > 0) return s;
    // The release: the ball is solved to pitch on its mark, and drifts from the hand to its line.
    s.phase = 'flight';
    const v = pace(s),
      time = (BOWL.release - s.pitch) / v;
    Object.assign(b, {
      x: 0.8,
      y: BOWL.release,
      h: BOWL.height,
      vx: ((s.line - 0.8) * v) / BOWL.release,
      vy: -v,
      vh: -0.3
    });
    s.gravity = Math.max(0, (2 * (BOWL.height - BALL - 0.3 * time)) / (time * time));
    return s;
  }

  bowler.y = Math.max(BOWL.release - 2, bowler.y - 3 * dt);
  if (s.phase === 'play' || s.phase === 'shot') s.playT += dt;
  if (s.plan) field(s, s.plan);
  else fly(s, dt);
  if (s.phase === 'flight' && s.passed < 0 && b.y <= PITCH.reach) s.passed = s.t - (PITCH.reach - b.y) / Math.abs(b.vy);
  if (bat.swing >= 0) {
    // A swipe on a touch screen lofts the shot just after the tap, before the bat comes down.
    if (bat.swing < SWING.contact && !s.decided) bat.loft ||= input.loft;
    const before = bat.swing;
    bat.swing = Math.min(SWING.duration, bat.swing + dt);
    if (s.phase === 'flight' && !s.decided && before < SWING.contact && bat.swing >= SWING.contact) {
      decide(s, s.passed >= 0 ? s.t - s.passed : -arrival(s));
    }
    // A swing that was far too early can be tried again once the bat is back.
    if (s.phase === 'flight' && bat.swing >= SWING.duration && s.passed < 0) {
      Object.assign(bat, { swing: -1, hit: null, loft: false });
      s.decided = false;
    }
  }
  // Still in flight means no shot was made: a miss, or no swing.
  if (s.phase === 'flight' && b.y <= PITCH.stumps) beaten(s);
  // The ball in the field gives its result when it is fielded, caught, or over the rope.
  if (s.phase === 'play' && s.plan && s.playT >= s.plan.at) finish(s, s.pending!);

  if (s.phase === 'shot' && (s.timer -= dt) <= 0) {
    if (won(s) || s.wickets >= MATCH.wickets || s.balls >= maxBalls(s)) {
      s.over = true;
      s.phase = 'over';
    } else nextBall(s);
  }
  return s;
}
