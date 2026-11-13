export const W = 240,
  H = 120;
/** Sand line, net position and the top of the net, in canvas pixels. */
export const GROUND = 101,
  NET_X = 120,
  NET_TOP = 60,
  NET_HALF = 1;
export const BALL = 4.5;
/** Collision circles: the head and the body, measured up from the feet. */
export const HEAD = 4.5,
  HEAD_UP = 20,
  BODY = 5,
  BODY_UP = 11;
/** The hands, when the arms are up for a hit. */
export const HAND_UP = 27;

export const MATCH = {
  target: 7,
  minTarget: 5,
  maxTarget: 15,
  targetStep: 2,
  step: 1 / 120,
  maxFrame: 0.25,
  celebration: 1.1,
  toss: 0.6,
  touches: 3
};
export const MOVEMENT = {
  speed: 86,
  acceleration: 800,
  braking: 1060,
  airControl: 0.8,
  jumpSpeed: 172,
  gravity: 475,
  landing: 0.1,
  stride: 5.5
};
export const PHYSICS = {
  gravity: 240,
  groundBounce: 0.45,
  wallBounce: 0.8,
  netBounce: 0.5,
  minBounce: 24,
  airDrag: 0.12,
  rollingDrag: 2.4,
  maxSpeed: 300
};
/** A ball that lands on a player: it pops up, leaning toward the net. */
export const BUMP = { lift: 188, aim: 150, lean: 34, carry: 0.4, cooldown: 0.14 };
export const SERVE = { vx: 100, vy: -172, height: 30, base: 46 };
export const SWING = {
  duration: 0.3,
  contact: 0.05,
  contactHold: 0.09,
  cooldown: 0.2,
  reach: 11,
  spike: { vx: 225, vy: 80 },
  drive: { vx: 150, vy: -182 },
  set: { vx: 26, vy: -232 }
};
/** A dive: a low lunge along the sand. A ball that meets the arms pops up high (a dig). */
export const DIVE = { speed: 150, hop: 60, duration: 0.6, slide: 5, reach: 9, lift: 205, cooldown: 0.2 };
/** CPU run speed, seconds between its decisions, and hit power. The demo always plays Normal. */
export const LEVELS = [
  { name: 'Easy', speed: 54, think: 0.3, power: 0.82 },
  { name: 'Normal', speed: 66, think: 0.17, power: 0.92 },
  { name: 'Hard', speed: 78, think: 0.08, power: 1 }
] as const;

export const CONTROLS = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  // S while running dives; S standing still sets.
  jump: ['KeyW', 'ArrowUp'],
  set: ['KeyS', 'ArrowDown'],
  hit: 'Space',
  pause: 'Escape',
  // Match settings, read only when no match is in play.
  levels: ['Digit1', 'Digit2', 'Digit3'],
  less: 'KeyQ',
  more: 'KeyE'
};
export const OPPONENT_NAME = 'CPU';
