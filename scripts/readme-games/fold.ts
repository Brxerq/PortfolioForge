import { burst, stepParticles } from '../../packages/sections/src/hero/games/pixels';
import { newFx, paint, POP, scrollOf } from '../../packages/sections/src/hero/games/fold/draw';
import {
  ceil,
  floor,
  FOLD,
  planeX,
  score,
  start,
  step,
  type Flight
} from '../../packages/sections/src/hero/games/fold/rules';
import { VIEW, seeded, sentinel, themed } from './themed';

/** Where the plane should be: the middle of the next gap ahead, else the middle of the page. */
function aim(f: Flight) {
  const px = planeX(f);
  const gate = f.things
    .filter((t) => t.kind === 'head' && t.y === f.area.top && t.x + t.w > px - 8)
    .sort((a, b) => a.x - b.x)[0];
  if (!gate) return (ceil(f) + floor(f)) / 2;
  const lower = f.things.find((t) => t.kind === 'head' && t.x === gate.x && t.y > gate.y);
  return lower ? (gate.y + gate.h + lower.y) / 2 : (ceil(f) + floor(f)) / 2;
}

/** Flaps when it sinks under the gap's middle. */
const steer = (f: Flight) => f.y > aim(f) + 3 * f.k && f.vy > -10 * f.k;

/**
 * Plays ahead: tries a flap now and none now (each then steered) on a copy of the flight for the next second, and
 * takes the one that loses no plane, a flap only when it must.
 */
function bot(f: Flight) {
  const lost = (flap: boolean) => {
    const c = structuredClone(f);
    const rnd = seeded(1);
    for (let t = 0; t < 1; t += 1 / 60) step(c, 1 / 60, t === 0 ? flap : steer(c), rnd);
    return f.lives - c.lives;
  };
  const want = steer(f);
  return lost(want) === 0 ? want : lost(!want) < lost(want) ? !want : want;
}

/** Paper plane flown by a bot through the first gaps, with the page's trail, speed lines and paper bits. */
export function fold(fps: number) {
  return themed(Math.min(fps, 15), 6, (dark) => {
    const f = start({ w: VIEW.w, h: VIEW.h, top: VIEW.top });
    const e = newFx();
    const rnd = seeded(11);
    // The game's own effects draw with Math.random: seeded here, so the clip is the same every run.
    Math.random = seeded(12);
    const ink = sentinel(dark);
    // The game loop's effects (fold/game.tsx), without the words and sounds.
    const step1 = (dt: number) => {
      e.clock += dt;
      step(f, dt, bot(f), rnd);
      const px = planeX(f);
      const k = f.k;
      if (!e.folded && f.time >= FOLD.fold) {
        e.folded = true;
        burst(e.particles, px, f.y, ink.muted, { n: 8, speed: 40, life: 0.4 });
      }
      e.trail.push({ at: scrollOf(f), y: f.y });
      if (e.trail.length > 28) e.trail.shift();
      if (Math.random() < (f.speed / FOLD.maxSpeed) * 0.35)
        e.lines.push({
          x: VIEW.w,
          y: f.area.top + Math.random() * (f.area.h - f.area.top),
          len: 10 + Math.random() * 24
        });
      for (const l of e.lines) l.x -= f.speed * k * 2.2 * dt;
      e.lines = e.lines.filter((l) => l.x + l.len > 0);
      for (const p of e.popped) p.t.x -= f.speed * k * dt;
      e.popped = e.popped.filter((p) => (p.life -= dt) > 0);
      if (f.hit) e.popped.push({ t: f.hit, life: POP });
      if (f.picked) {
        burst(e.particles, f.picked.x, f.picked.y, ink.accent, { n: 8, speed: 55, life: 0.45 });
        e.texts.push({ x: f.picked.x, y: f.picked.y - 22 * k, life: 0.7, text: '+1' });
      }
      stepParticles(e.particles, dt, 90);
      e.texts = e.texts.filter((p) => (p.life -= dt) > 0);
    };
    // From just before the first clippings come in.
    while (f.time < 4.6) step1(1 / 60);
    return (ctx, per, dt) => {
      for (let n = 0; n < per; n++) step1(dt);
      if (f.over) return null;
      paint(ctx, ink, f, e, VIEW);
      return score(f);
    };
  });
}
