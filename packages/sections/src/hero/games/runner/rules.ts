/**
 * The glyph runner's rules, without drawing: a runner on a text line jumps `#` and `|` and ducks under `=`. Its own
 * rule: it picks up letters on the way, which type a shell command; each command typed is worth a bonus.
 */

/** The runner's left edge and width, and where the ground line is, in canvas units. */
export const RUNNER = { x: 40, w: 8, stand: 14, duck: 7 } as const;
export const RUN = {
  speed: 140,
  /** Speed gained per second, up to `top`. */
  faster: 4,
  top: 280,
  jump: 230,
  gravity: 900,
  /** Down in a jump pulls the runner down this much harder. */
  drop: 1800,
  /** The first obstacle reaches the runner after about 3.4 seconds. */
  first: 520,
  /** Units per metre of the score. */
  metre: 10,
  /** Score for each command typed. */
  bonus: 20
} as const;

/** The commands the letters type, in turn. Shell words, the same in every language. */
export const COMMANDS = ['ls', 'make', 'git push', 'npm test', 'cd ~/site', 'ssh forge'] as const;
/** A letter's size in units, and the heights it floats at: on the run line, or a jump up. */
const LETTER = { w: 9, h: 11, low: 2, high: 26 } as const;
export type Letter = { x: number; y: number; ch: string };

/** `low`: a run of `#` to jump. `tall`: a `|` post to jump. `high`: a `=` bar overhead to duck under. */
export type Kind = 'low' | 'tall' | 'high';
export type Obstacle = { x: number; w: number; kind: Kind; passed?: boolean };
export type Run = {
  /** Distance run, in units. */
  dist: number;
  speed: number;
  /** Height of the runner's feet over the ground, and its upward speed. */
  y: number;
  vy: number;
  duck: boolean;
  obstacles: Obstacle[];
  /** Obstacles left behind. */
  cleared: number;
  /** Where the next obstacle starts, in distance units. */
  next: number;
  /** The command being typed (index in COMMANDS), how much of it is typed, and the letter on the way. */
  cmd: number;
  typed: number;
  letter: Letter | null;
  /** The commands typed so far, newest last. */
  log: string[];
  over: boolean;
};
export type Input = { jump: boolean; duck: boolean };

/** Top and bottom of an obstacle, in units over the ground. */
export const SPAN: Record<Kind, { bottom: number; top: number }> = {
  low: { bottom: 0, top: 9 },
  tall: { bottom: 0, top: 16 },
  high: { bottom: 10, top: 26 }
};

export const start = (): Run => ({
  dist: 0,
  speed: RUN.speed,
  y: 0,
  vy: 0,
  duck: false,
  obstacles: [],
  cleared: 0,
  next: RUN.first,
  cmd: 0,
  typed: 0,
  // The first letter waits on the run line before the first obstacle, so the pickup shows from the start.
  letter: { x: 300, y: LETTER.low, ch: COMMANDS[0][0]! },
  log: [],
  over: false
});

export const metres = (r: Run) => Math.floor(r.dist / RUN.metre);
export const score = (r: Run) => metres(r) + r.log.length * RUN.bonus;
export const command = (r: Run) => COMMANDS[r.cmd % COMMANDS.length]!;

/** Types the letter picked up, and the spaces after it; a full command goes to the log and the next one starts. */
function type(r: Run) {
  const cmd = command(r);
  r.typed++;
  while (cmd[r.typed] === ' ') r.typed++;
  if (r.typed < cmd.length) return;
  r.log.push(cmd);
  r.cmd++;
  r.typed = 0;
}

function spawn(r: Run, random: () => number) {
  const roll = random();
  const kind: Kind = r.dist < 600 ? 'low' : roll < 0.5 ? 'low' : roll < 0.75 ? 'tall' : 'high';
  const w = kind === 'low' ? 8 * (1 + Math.floor(random() * 3)) : kind === 'tall' ? 6 : 32;
  r.obstacles.push({ x: r.next, w, kind });
  const end = r.next + w;
  // Gaps grow with speed, so the time between obstacles stays fair.
  r.next += (150 + random() * 130) * (r.speed / RUN.speed);
  // The next letter of the command floats in the middle of the gap, on the line or a jump up.
  if (!r.letter)
    r.letter = {
      x: (end + r.next) / 2 - LETTER.w / 2,
      y: random() < 0.5 ? LETTER.low : LETTER.high,
      ch: command(r)[r.typed]!
    };
}

/** One step of `dt` seconds. Returns false once the runner hits something. */
export function step(r: Run, input: Input, dt: number, random = Math.random): boolean {
  if (r.over) return false;
  r.speed = Math.min(RUN.top, r.speed + RUN.faster * dt);
  r.dist += r.speed * dt;
  const ground = r.y <= 0;
  r.duck = input.duck && ground;
  if (input.jump && ground) r.vy = RUN.jump;
  if (!ground || r.vy > 0) {
    r.vy -= (input.duck ? RUN.drop : RUN.gravity) * dt;
    r.y = Math.max(0, r.y + r.vy * dt);
    if (r.y === 0) r.vy = 0;
  }
  // Obstacles are placed one view ahead (the view is 400 units wide).
  while (r.next < r.dist + 480) spawn(r, random);
  const left = r.dist + RUNNER.x;
  const right = left + RUNNER.w;
  const feet = r.y;
  const head = feet + (r.duck ? RUNNER.duck : RUNNER.stand);
  for (const o of r.obstacles) {
    const span = SPAN[o.kind];
    // One unit of grace on each side, so a near miss is a miss.
    const across = right - 1 > o.x && left + 1 < o.x + o.w;
    const through = head - 1 > span.bottom && feet + 1 < span.top;
    if (across && through) {
      r.over = true;
      return false;
    }
    if (!o.passed && o.x + o.w < left) {
      o.passed = true;
      r.cleared++;
    }
  }
  r.obstacles = r.obstacles.filter((o) => o.x + o.w > r.dist - 40);
  const l = r.letter;
  if (l) {
    const touch = right > l.x && left < l.x + LETTER.w && head > l.y && feet < l.y + LETTER.h;
    if (touch) type(r);
    // Picked up or missed: a missed letter comes again in a later gap.
    if (touch || l.x + LETTER.w < left - 4) r.letter = null;
  }
  return true;
}
