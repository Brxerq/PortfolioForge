import { CHASE } from './config';

/**
 * Poster chase's rules, without drawing. A maze of `cols` by `rows` cells (both odd): walls are whole cells, the
 * paths between them one cell wide, and one row runs out of both sides and wraps. The stamp eats the dots; the
 * erasers chase it. A paint can turns the erasers for a while, and then the stamp can catch them.
 */
export type Dir = 0 | 1 | 2 | 3;
/** 0 right, 1 down, 2 left, 3 up. */
export const STEPS: Record<Dir, { x: number; y: number }> = {
  0: { x: 1, y: 0 },
  1: { x: 0, y: 1 },
  2: { x: -1, y: 0 },
  3: { x: 0, y: -1 }
};
const DIRS: Dir[] = [0, 1, 2, 3];
const back = (d: Dir) => ((d + 2) % 4) as Dir;

/** A thing on the board: on cell x, y and `p` of the way to the next cell in `dir` (-1: standing). */
export type Mover = { x: number; y: number; dir: Dir | -1; p: number };
export type Eraser = Mover & {
  /** Where it starts and comes back. */
  home: { x: number; y: number };
  /** Seconds before it moves (at the start, after a lost life, after it was caught). */
  wait: number;
  /** Seconds it is off the board after it was caught. */
  out: number;
};

export type Chase = {
  cols: number;
  rows: number;
  /** One row of booleans a row: true is a wall. */
  walls: boolean[][];
  /** The row that wraps from side to side. */
  tunnel: number;
  /** 1 a dot, 2 a paint can, 0 nothing, a row a list. */
  food: number[][];
  left: number;
  stamp: Mover & { want: Dir | -1; start: { x: number; y: number } };
  erasers: Eraser[];
  score: number;
  lives: number;
  /** Boards cleared. */
  level: number;
  /** Seconds the erasers still run from the stamp. */
  fright: number;
  /** Seconds the board holds still after a lost life. */
  hold: number;
  t: number;
  over: boolean;
  /** Seconds since the round ended. */
  end: number;
  /** What happened in the last step, for the effects and the live text. */
  happened: ('dot' | 'can' | 'catch' | 'hit' | 'clear')[];
  /** Where the last thing was eaten or caught. */
  at: { x: number; y: number } | null;
};

const odd = (n: number) => (n % 2 ? n : n - 1);

/** A maze on odd sizes: a random tree of paths, then most dead ends opened, so every part has a way round. */
export function maze(cols: number, rows: number, rnd: () => number) {
  const walls = Array.from({ length: rows }, () => Array.from({ length: cols }, () => true));
  const rooms = (x: number, y: number) => x > 0 && y > 0 && x < cols - 1 && y < rows - 1;
  const open = (x: number, y: number) => walls[y]![x] === false;
  const stack = [{ x: 1, y: 1 }];
  walls[1]![1] = false;
  while (stack.length) {
    const c = stack[stack.length - 1]!;
    const next = DIRS.map((d) => ({ x: c.x + 2 * STEPS[d].x, y: c.y + 2 * STEPS[d].y })).filter(
      (n) => rooms(n.x, n.y) && !open(n.x, n.y)
    );
    if (!next.length) {
      stack.pop();
      continue;
    }
    const n = next[Math.floor(rnd() * next.length)]!;
    walls[(c.y + n.y) / 2]![(c.x + n.x) / 2] = false;
    walls[n.y]![n.x] = false;
    stack.push(n);
  }
  // Open the dead ends and some more walls between paths, so the erasers can be dodged.
  for (let y = 1; y < rows - 1; y += 2)
    for (let x = 1; x < cols - 1; x += 2) {
      const shut = DIRS.filter(
        (d) => rooms(x + 2 * STEPS[d].x, y + 2 * STEPS[d].y) && !open(x + STEPS[d].x, y + STEPS[d].y)
      );
      const ways = DIRS.filter((d) => open(x + STEPS[d].x, y + STEPS[d].y)).length;
      if (shut.length && (ways <= 1 || rnd() < 0.18)) {
        const d = shut[Math.floor(rnd() * shut.length)]!;
        walls[y + STEPS[d].y]![x + STEPS[d].x] = false;
      }
    }
  const tunnel = odd(Math.floor(rows / 2));
  walls[tunnel]![0] = false;
  walls[tunnel]![cols - 1] = false;
  return { walls, tunnel };
}

/** Whether a thing can stand on cell x, y (x wraps on the tunnel row). */
export function free(c: Chase, x: number, y: number) {
  if (y < 0 || y >= c.rows) return false;
  return c.walls[y]![(x + c.cols) % c.cols] === false;
}
const can = (c: Chase, m: { x: number; y: number }, d: Dir) => free(c, m.x + STEPS[d].x, m.y + STEPS[d].y);

/** The erasers' corners: the top left, the top right and the top middle. */
function homes(cols: number) {
  const mid = odd(Math.floor(cols / 2));
  return [
    { x: 1, y: 1 },
    { x: cols - 2, y: 1 },
    { x: mid, y: 1 }
  ];
}

/** A new board for the same round: a new maze, every dot back, everyone at the start. */
function board(c: Chase, rnd: () => number) {
  const { walls, tunnel } = maze(c.cols, c.rows, rnd);
  c.walls = walls;
  c.tunnel = tunnel;
  const start = { x: odd(Math.floor(c.cols / 2)), y: c.rows - 2 };
  c.stamp.start = start;
  const cans = [
    { x: 1, y: c.rows - 2 },
    { x: c.cols - 2, y: c.rows - 2 },
    { x: odd(Math.floor(c.cols / 4)), y: 1 },
    { x: odd(Math.floor((3 * c.cols) / 4)), y: 1 }
  ];
  const near = (p: { x: number; y: number }, list: { x: number; y: number }[]) =>
    list.some((h) => Math.abs(h.x - p.x) + Math.abs(h.y - p.y) < 2);
  const corners = homes(c.cols);
  c.food = walls.map((row, y) =>
    row.map((wall, x) => {
      if (wall || x === 0 || x === c.cols - 1) return 0;
      if (cans.some((k) => k.x === x && k.y === y)) return 2;
      return near({ x, y }, [start, ...corners]) ? 0 : 1;
    })
  );
  c.left = c.food.flat().filter(Boolean).length;
  c.erasers = corners.slice(0, CHASE.erasers).map((home, i) => ({
    ...home,
    home,
    dir: -1,
    p: 0,
    wait: CHASE.wait[i]!,
    out: 0
  }));
  reset(c, false);
}

/** Everyone back to the start, after a lost life (the erasers wait a little less than at the round's start). */
function reset(c: Chase, again: boolean) {
  Object.assign(c.stamp, { ...c.stamp.start, dir: -1, p: 0, want: -1 });
  c.erasers.forEach((e, i) =>
    Object.assign(e, { ...e.home, dir: -1, p: 0, out: 0, wait: again ? 1 + i * 0.8 : e.wait })
  );
  c.fright = 0;
}

export function start(cols = 49, rows = 11, rnd: () => number = Math.random): Chase {
  cols = Math.max(9, odd(cols));
  rows = Math.max(5, odd(rows));
  const c: Chase = {
    cols,
    rows,
    walls: [],
    tunnel: 0,
    food: [],
    left: 0,
    stamp: { x: 0, y: 0, dir: -1, p: 0, want: -1, start: { x: 0, y: 0 } },
    erasers: [],
    score: 0,
    lives: CHASE.lives,
    level: 0,
    fright: 0,
    hold: 0,
    t: 0,
    over: false,
    end: 0,
    happened: [],
    at: null
  };
  board(c, rnd);
  return c;
}

/** Asks the stamp to go `dir`: at once when it turns back, else at the next cell where that way is open. */
export function steer(c: Chase, dir: Dir) {
  const s = c.stamp;
  s.want = dir;
  if (s.dir !== -1 && dir === back(s.dir) && s.p > 0) {
    // Turn round between two cells: the next cell becomes the one it came from.
    s.x = (s.x + STEPS[s.dir].x + c.cols) % c.cols;
    s.y += STEPS[s.dir].y;
    s.p = 1 - s.p;
    s.dir = dir;
  }
}

/** Turns left (-1) or right (+1) of the way the stamp goes or wants to go. */
export function steerBy(c: Chase, by: -1 | 1) {
  // From the way it wants to go, so a second press turns further (twice right is back) before the turn is made.
  const now = c.stamp.want !== -1 ? c.stamp.want : c.stamp.dir !== -1 ? c.stamp.dir : 3;
  steer(c, ((now + by + 4) % 4) as Dir);
}

/** Where a thing is drawn, in cells (a fraction of the way to its next cell). */
export function place(m: Mover) {
  if (m.dir === -1) return { x: m.x, y: m.y };
  return { x: m.x + STEPS[m.dir].x * m.p, y: m.y + STEPS[m.dir].y * m.p };
}

/** Moves a thing `dist` cells; `choose` picks its way on each cell it reaches. */
function go(c: Chase, m: Mover, dist: number, choose: () => Dir | -1) {
  if (m.dir === -1) {
    m.dir = choose();
    if (m.dir === -1) return;
  }
  m.p += dist;
  while (m.p >= 1) {
    m.x = (m.x + STEPS[m.dir as Dir].x + c.cols) % c.cols;
    m.y += STEPS[m.dir as Dir].y;
    m.p -= 1;
    eat(c, m);
    const d = choose();
    if (d === -1) {
      m.dir = -1;
      m.p = 0;
      return;
    }
    m.dir = d;
  }
}

function eat(c: Chase, m: Mover) {
  if (m !== c.stamp) return;
  const f = c.food[m.y]?.[m.x];
  if (!f) return;
  c.food[m.y]![m.x] = 0;
  c.left--;
  c.at = { x: m.x, y: m.y };
  if (f === 2) {
    c.score += CHASE.can;
    c.fright = CHASE.fright;
    c.happened.push('can');
  } else {
    c.score += CHASE.dot;
    c.happened.push('dot');
  }
}

/** The stamp's way on a cell: the asked way when open, else on as it goes, else it stands. */
function stampWay(c: Chase): Dir | -1 {
  const s = c.stamp;
  if (s.want !== -1 && can(c, s, s.want)) return s.want;
  if (s.dir !== -1 && can(c, s, s.dir)) return s.dir;
  return -1;
}

/** An eraser's way on a cell: never straight back unless it must, toward its target, or at random while it runs. */
function eraserWay(c: Chase, e: Eraser, i: number, rnd: () => number): Dir | -1 {
  const ways = DIRS.filter((d) => can(c, e, d) && (e.dir === -1 || d !== back(e.dir)));
  if (!ways.length) return e.dir === -1 ? -1 : back(e.dir);
  if (c.fright > 0) return ways[Math.floor(rnd() * ways.length)]!;
  const s = c.stamp;
  const ahead = s.dir === -1 ? { x: 0, y: 0 } : STEPS[s.dir];
  // The first goes for the stamp, the second for four cells ahead of it, the third for it only when near.
  const near = Math.abs(e.x - s.x) + Math.abs(e.y - s.y) < 10;
  const target =
    i === 1 ? { x: s.x + 4 * ahead.x, y: s.y + 4 * ahead.y } : i === 2 && !near ? e.home : { x: s.x, y: s.y };
  const far = (d: Dir) => (e.x + STEPS[d].x - target.x) ** 2 + (e.y + STEPS[d].y - target.y) ** 2;
  return ways.reduce((a, b) => (far(b) < far(a) ? b : a));
}

/** One step of `dt` seconds. Returns false once the round is over and its end pose has played. */
export function step(c: Chase, dt: number, rnd: () => number = Math.random): boolean {
  c.happened = [];
  c.at = null;
  if (c.over) {
    c.end += dt;
    return c.end < CHASE.end;
  }
  c.t += dt;
  if (c.hold > 0) {
    c.hold -= dt;
    return true;
  }
  c.fright = Math.max(0, c.fright - dt);
  go(c, c.stamp, CHASE.speed * dt, () => stampWay(c));
  const speed = (c.fright > 0 ? CHASE.scared : CHASE.eraser + c.level * CHASE.faster) * dt;
  c.erasers.forEach((e, i) => {
    if (e.out > 0) {
      e.out -= dt;
      if (e.out <= 0) Object.assign(e, { ...e.home, dir: -1, p: 0, wait: 0.5 });
      return;
    }
    if (e.wait > 0) {
      e.wait -= dt;
      return;
    }
    go(c, e, speed, () => eraserWay(c, e, i, rnd));
  });
  const me = place(c.stamp);
  for (const e of c.erasers) {
    if (e.out > 0) continue;
    const at = place(e);
    if (Math.abs(at.x - me.x) + Math.abs(at.y - me.y) > 0.6) continue;
    if (c.fright > 0) {
      e.out = CHASE.back;
      c.score += CHASE.caught;
      c.at = { x: Math.round(at.x), y: Math.round(at.y) };
      c.happened.push('catch');
      continue;
    }
    c.lives--;
    c.happened.push('hit');
    if (c.lives <= 0) {
      c.over = true;
      return true;
    }
    reset(c, true);
    c.hold = CHASE.hold;
    return true;
  }
  if (c.left <= 0) {
    c.level++;
    c.happened.push('clear');
    board(c, rnd);
    c.hold = CHASE.hold;
  }
  return true;
}
