export const W = 240,
  H = 120;
export const GROUND = 101,
  BAR = 64,
  MOUTH = 18;
export const BALL = 4.5,
  POST = 1.25;
export const HEAD = 8,
  HEAD_UP = 17,
  BODY = 5,
  BODY_UP = 5.5;

export const MATCH = {
  duration: 60,
  minDuration: 30,
  maxDuration: 180,
  durationStep: 15,
  step: 1 / 120,
  maxFrame: 0.25,
  celebration: 0.85,
  deadBall: 3
};
export const MOVEMENT = {
  speed: 83,
  acceleration: 780,
  braking: 1040,
  airControl: 0.76,
  jumpSpeed: 167,
  gravity: 475,
  landing: 0.1,
  stride: 5.5
};
export const PHYSICS = {
  gravity: 337,
  groundBounce: 0.67,
  postBounce: 0.79,
  wallBounce: 0.83,
  playerBounce: 0.52,
  minBounce: 28,
  airDrag: 0.23,
  rollingDrag: 1.72,
  stopSpeed: 2,
  maxSpeed: 335
};
/** CPU run speed, seconds between its decisions, and kick power. The demo always plays Normal. */
export const LEVELS = [
  { name: 'Easy', speed: 43, think: 0.32, power: 0.72 },
  { name: 'Normal', speed: 51, think: 0.2, power: 0.79 },
  { name: 'Hard', speed: 60, think: 0.1, power: 0.88 }
] as const;
export const NET = { depth: 15, drag: 5, bounce: 0.2, ripple: 0.9 };
export const KICK = {
  duration: 0.34,
  contact: 0.065,
  contactHold: 0.075,
  followThrough: 0.235,
  cooldown: 0.225,
  footX: 9.5,
  footY: 3.5,
  reach: 7,
  power: 220,
  runBoost: 0.3,
  chipRun: 0.08,
  chipPower: 1.05,
  airBoost: 1.15,
  jumpLift: 0.2,
  lowAngle: (30 * Math.PI) / 180,
  highAngle: (44 * Math.PI) / 180,
  chipAngle: (76 * Math.PI) / 180,
  airAngle: (26 * Math.PI) / 180,
  recoil: 5,
  impact: 0.105,
  trail: 0.19
};

export const CONTROLS = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  jump: ['KeyW', 'ArrowUp'],
  chip: ['KeyS', 'ArrowDown'],
  kick: 'Space',
  pause: 'Escape',
  // Match settings, read only when no match is in play.
  levels: ['Digit1', 'Digit2', 'Digit3'],
  less: 'KeyQ',
  more: 'KeyE'
};
export const OPPONENT_NAME = 'CPU';
