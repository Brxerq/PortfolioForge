export const W = 240,
  H = 120;
/**
 * The camera is behind the batter's stumps, high up, looking down the pitch. World units are
 * metres: x across (negative is left on screen), y down the pitch away from the camera (the
 * batter's crease is 0, the bowler's is PITCH.length), h up. A point `d = y + back` metres from
 * the camera is drawn at screen y = horizon + drop / d, and one metre there is focal / d pixels.
 */
export const VIEW = { cx: 120, horizon: 6, drop: 2000, focal: 215, back: 20 };
/** The pitch: its length and half width, where both sets of stumps stand, where the batter stands (x) and meets the ball (y), and the ball's line (x). */
export const PITCH = {
  length: 20,
  half: 1.5,
  stumps: -1.2,
  farStumps: 20.6,
  stumpH: 0.71,
  batter: -0.75,
  reach: 0.6,
  line: 0.25
};
/**
 * The ground is an oval. Fielding is worked out in field units, where the rope is the circle of
 * radius 1: u = x / a, v = (y - cy) / b. HOME is the batter there. The rope is sized to sit just
 * inside the painted stadium wall (the day and dusk pictures in art.ts).
 */
export const OVAL = { a: 26, b: 36, cy: 6 };
export const HOME = { u: 0, v: -OVAL.cy / OVAL.b };
export const BALL = 0.1;

export const MATCH = {
  overs: 2,
  minOvers: 1,
  maxOvers: 5,
  wickets: 3,
  perOver: 6,
  step: 1 / 120,
  maxFrame: 0.25,
  /** Seconds before the run-up, of the run-up, and of the pause that shows the result. */
  wait: 0.6,
  runup: 1.1,
  result: 1.4
};
/** Running between the creases: the wait after the hit, the seconds for one run, and the lane (x) the batter runs in. */
export const RUN = { delay: 0.8, trip: 0.72, lane: -2 };
export const BOWL = {
  /** The run-up starts here (y) and the ball leaves the hand at the far crease, at this height. */
  from: 28,
  release: 20,
  height: 2.1,
  /** Gravity before the bounce is solved per ball so the ball pitches on its mark; this is after it. */
  gravity: 12,
  keep: 0.9,
  settle: 0.4
};
/**
 * Where each ball pitches (y, give or take `spread`), its pace (times the level's), and its height
 * at the bat after the bounce. A yorker pitches at the feet, a bouncer short and rises to the head.
 * A wide goes down the far right (WIDE_LINE) and cannot be hit.
 */
export const DELIVERIES = {
  good: { pitch: 7.5, spread: 1.5, pace: 1, height: 0.7 },
  yorker: { pitch: 1.7, spread: 0.3, pace: 1.08, height: 0.12 },
  bouncer: { pitch: 12, spread: 0.8, pace: 1.02, height: 1.7 },
  slower: { pitch: 7.5, spread: 1, pace: 0.7, height: 0.7 },
  wide: { pitch: 7.5, spread: 1, pace: 1, height: 0.7 }
} as const;
export type Kind = keyof typeof DELIVERIES;
export const WIDE_LINE = 1.7;

export const SWING = { duration: 0.42, contact: 0.15 };
/** The five aims, in degrees from straight down the ground: left of the screen is negative. */
export const AIMS = [-68, -34, 0, 34, 68];
/**
 * A shot's quality is 1 for timing inside the first `sweet` of the level's timing window, and falls
 * to 0 at the edge of the window.
 * Under `edge` the ball takes the edge and can be caught behind. Otherwise it goes where the bat
 * aims, turned up to `turn` degrees by the timing (early pulls it left, late slices it right) and
 * `noise` degrees by luck. Speeds are in field units per second: a ground shot leaves the bat at
 * `speed` (times `weak` at quality 0) and slows by `drag`. A loft carries `carry` (times
 * `short` at quality 0), is in the air for `air[0] + air[1] * distance` seconds, peaks at `peak`
 * metres, and rolls on at `roll` of its pace. A square loft carries up to `square` less.
 */
export const SHOT = {
  sweet: 0.15,
  edge: 0.14,
  turn: 26,
  noise: 5,
  speed: 1.65,
  weak: 0.35,
  drag: 1,
  carry: 1.25,
  short: 0.3,
  air: [1.1, 0.9],
  peak: 7.5,
  roll: 0.3,
  square: 0.06
};
/**
 * Fielders: speed in field units per second (and under a high ball, which they watch as they run), the wait before they move, how near the ball they
 * must get to stop it or (in the air, below `hands` metres) to catch it, the seconds to pick it up,
 * and the pace of the throw.
 */
export const FIELDING = {
  speed: 0.28,
  under: 0.17,
  react: 0.25,
  reach: 0.04,
  catchReach: 0.045,
  hands: 2.4,
  pick: 0.3,
  throw: 0.6
};

/** Fielding positions, in metres. Everything is in front of the batter, where the camera can see it. */
export const SPOTS = {
  point: [-11.6, 2.85],
  cover: [-11.6, 10.5],
  midOff: [-5.2, 21.3],
  midOn: [5.2, 21.3],
  midwicket: [11.6, 10.5],
  squareLeg: [11.6, 2.85],
  deepPoint: [-15.5, 12],
  deepCover: [-18.1, 20.4],
  longOff: [-7.9, 34.8],
  straight: [0, 37.5],
  longOn: [7.9, 34.8],
  deepMidwicket: [18.1, 20.4],
  deepSquare: [15.5, 12],
  extraCover: [-9.4, 15.9],
  shortMidwicket: [9.4, 15.9]
} as const;
export type Spot = keyof typeof SPOTS;
/**
 * Pace in m/s, the timing window in seconds (a bigger error is a miss), how often an edge is
 * caught behind and a catch in the field is held, how long before the release the pitch mark
 * shows, the mix of balls (good, yorker, bouncer, slower, wide), the runs to chase per over, and
 * the fields: a match starts on any of them and the bowler sets the next one each over, so the gaps move. The demo plays Normal.
 */
export const LEVELS: readonly {
  name: string;
  pace: number;
  window: number;
  edge: number;
  hold: number;
  cue: number;
  mix: readonly number[];
  rate: number;
  fields: readonly (readonly Spot[])[];
}[] = [
  {
    name: 'Easy',
    pace: 10.5,
    window: 0.18,
    edge: 0.15,
    hold: 0.6,
    cue: MATCH.runup,
    mix: [56, 12, 12, 10, 10],
    rate: 12,
    fields: [
      ['point', 'cover', 'midOff', 'midOn', 'midwicket', 'longOn'],
      ['cover', 'midOff', 'midwicket', 'squareLeg', 'longOff', 'deepSquare'],
      ['point', 'extraCover', 'midOn', 'shortMidwicket', 'straight', 'deepCover']
    ]
  },
  {
    name: 'Normal',
    pace: 13.3,
    window: 0.145,
    edge: 0.3,
    hold: 0.75,
    cue: 0.6,
    mix: [40, 18, 16, 16, 10],
    rate: 11,
    fields: [
      ['point', 'cover', 'midOff', 'midOn', 'midwicket', 'squareLeg', 'longOff', 'deepMidwicket'],
      ['cover', 'extraCover', 'midOn', 'shortMidwicket', 'deepPoint', 'longOn', 'deepSquare', 'straight'],
      ['point', 'midOff', 'midwicket', 'squareLeg', 'deepCover', 'longOff', 'longOn', 'deepMidwicket']
    ]
  },
  {
    name: 'Hard',
    pace: 16.5,
    window: 0.125,
    edge: 0.45,
    hold: 0.65,
    cue: 0.3,
    mix: [28, 22, 20, 20, 10],
    rate: 11,
    fields: [
      ['point', 'cover', 'midOff', 'midOn', 'midwicket', 'squareLeg', 'deepCover', 'straight', 'deepMidwicket'],
      ['cover', 'extraCover', 'midOn', 'shortMidwicket', 'deepPoint', 'longOff', 'longOn', 'deepSquare', 'squareLeg'],
      ['point', 'midOff', 'midwicket', 'deepPoint', 'deepCover', 'longOff', 'longOn', 'deepMidwicket', 'deepSquare']
    ]
  }
];

export const CONTROLS = {
  swing: 'Space',
  loft: ['KeyS', 'ShiftLeft', 'ShiftRight', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  straight: ['KeyW', 'ArrowUp'],
  right: ['KeyD', 'ArrowRight'],
  pause: 'Escape',
  // Match settings, read only when no match is in play.
  levels: ['Digit1', 'Digit2', 'Digit3'],
  less: 'KeyQ',
  more: 'KeyE'
};
