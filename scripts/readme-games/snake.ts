import { fx, paint, react } from '../../packages/sections/src/hero/games/snake/draw';
import {
  STEPS,
  start,
  step,
  turn,
  type Cell,
  type Dir,
  type Snake
} from '../../packages/sections/src/hero/games/snake/rules';
import { grid } from '../../packages/sections/src/hero/games/snake/scene';
import { VIEW, seeded, sentinel, themed } from './themed';

/** The first turn on a shortest way to the nearest bug, around the body; the edges wrap. */
function way(s: Snake): Dir {
  const key = (c: Cell) => c.y * s.cols + c.x;
  const blocked = new Set(s.body.slice(0, -1).map(key));
  const head = s.body[0]!;
  const first = new Map<number, Dir>();
  const queue: Cell[] = [];
  for (const d of [0, 1, 2, 3] as Dir[]) {
    if ((d + 2) % 4 === s.dir) continue;
    const c = { x: (head.x + STEPS[d].x + s.cols) % s.cols, y: (head.y + STEPS[d].y + s.rows) % s.rows };
    if (blocked.has(key(c)) || first.has(key(c))) continue;
    first.set(key(c), d);
    queue.push(c);
  }
  for (const c of queue) {
    if (s.bugs.some((b) => b.x === c.x && b.y === c.y)) return first.get(key(c))!;
    for (const d of [0, 1, 2, 3] as Dir[]) {
      const n = { x: (c.x + STEPS[d].x + s.cols) % s.cols, y: (c.y + STEPS[d].y + s.rows) % s.rows };
      if (blocked.has(key(n)) || first.has(key(n))) continue;
      first.set(key(n), first.get(key(c))!);
      queue.push(n);
    }
  }
  return s.dir;
}

/** Byte snake played by a small bot that goes for the nearest bug, until it has eaten six. */
export function snake(fps: number) {
  return themed(fps, 12, (dark) => {
    const g = grid(VIEW);
    const s = start(g.cols, g.rows, seeded(3));
    const f = fx();
    const rnd = seeded(5);
    const ink = sentinel(dark);
    let after = -1;
    return (ctx, per, dt) => {
      for (let n = 0; n < per; n++) {
        if (!s.turns.length) turn(s, way(s));
        step(s, dt, rnd);
        react(f, s, ink, dt);
      }
      // A short while after the sixth bug, so its pop shows.
      if (s.eaten >= 6 && after < 0) after = s.t;
      if (after >= 0 && s.t - after > 0.6) return null;
      paint(ctx, ink, s, f, VIEW, false);
      return s.eaten;
    };
  });
}
