import { CHASE } from '../../packages/sections/src/hero/games/chase/config';
import { fx, paint, react } from '../../packages/sections/src/hero/games/chase/draw';
import {
  free,
  place,
  start,
  steer,
  step,
  STEPS,
  type Chase,
  type Dir
} from '../../packages/sections/src/hero/games/chase/rules';
import { grid } from '../../packages/sections/src/hero/games/chase/scene';
import { VIEW, seeded, sentinel, themed } from './themed';

/**
 * The first step on a shortest way from the cell the stamp goes to: to the nearest eraser while they run, else to the
 * nearest dot, around the cells next to an eraser that still chases. The wrapping row wraps.
 */
function way(c: Chase): Dir | -1 {
  const s = c.stamp;
  const from =
    s.dir === -1 ? { x: s.x, y: s.y } : { x: (s.x + STEPS[s.dir].x + c.cols) % c.cols, y: s.y + STEPS[s.dir].y };
  const key = (x: number, y: number) => y * c.cols + x;
  const near = new Set<number>();
  const prey = new Set<number>();
  for (const e of c.erasers) {
    if (e.out > 0) continue;
    const at = place(e);
    const [ex, ey] = [Math.round(at.x), Math.round(at.y)];
    if (c.fright > CHASE.blink) prey.add(key(ex, ey));
    else
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ])
        near.add(key(ex + dx!, ey + dy!));
  }
  const first = new Map<number, Dir>();
  const queue: { x: number; y: number }[] = [];
  const push = (x: number, y: number, d: Dir) => {
    x = (x + c.cols) % c.cols;
    if (!free(c, x, y) || near.has(key(x, y)) || first.has(key(x, y))) return;
    first.set(key(x, y), d);
    queue.push({ x, y });
  };
  for (const d of [0, 1, 2, 3] as Dir[]) push(from.x + STEPS[d].x, from.y + STEPS[d].y, d);
  for (const p of queue) {
    const d = first.get(key(p.x, p.y))!;
    if (prey.size ? prey.has(key(p.x, p.y)) : c.food[p.y]![p.x]) return d;
    for (const n of [0, 1, 2, 3] as Dir[]) push(p.x + STEPS[n].x, p.y + STEPS[n].y, d);
  }
  return -1;
}

/** Poster chase played by a small bot: it eats the nearest dot, keeps off the erasers and hunts them after a can. */
export function chase(fps: number) {
  return themed(fps, 6, (dark) => {
    const g = grid(VIEW);
    const c = start(g.cols, g.rows, seeded(4));
    const f = fx();
    const rnd = seeded(6);
    const ink = sentinel(dark);
    return (ctx, per, dt) => {
      for (let n = 0; n < per; n++) {
        const d = way(c);
        if (d !== -1) steer(c, d);
        if (!step(c, dt, rnd)) return null;
        react(f, c, ink, dt);
      }
      paint(ctx, ink, c, f, VIEW, false);
      return c.score;
    };
  });
}
