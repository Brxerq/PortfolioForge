import { fx, paint, react } from '../../packages/sections/src/hero/games/runner/draw';
import { start, step, type Input, type Run } from '../../packages/sections/src/hero/games/runner/rules';
import { layout } from '../../packages/sections/src/hero/games/runner/scene';
import { VIEW, seeded, sentinel, themed } from './themed';

const PLANS: { input: (t: number) => Input }[] = [
  { input: () => ({ jump: false, hold: false, slide: false }) },
  { input: (t) => ({ jump: t < 0.02, hold: t < 0.35, slide: false }) },
  { input: (t) => ({ jump: t < 0.02, hold: false, slide: false }) },
  { input: (t) => ({ jump: false, hold: false, slide: t < 0.45 }) }
];

/**
 * Plays ahead: tries each plan (run on, a long jump, a short jump, a slide) on a copy of the run for the next second,
 * and takes the first that loses no heart. Takes the bytes as they come.
 */
function bot(r: Run, plan: { at: number; input: (t: number) => Input }): Input {
  const dt = 1 / 60;
  const lost = (p: (t: number) => Input) => {
    const c = structuredClone(r);
    const rnd = seeded(1);
    for (let t = 0; t < 1; t += dt) step(c, t < 0.6 ? p(t) : PLANS[0]!.input(t), dt, rnd);
    return r.lives - c.lives;
  };
  const going = r.t - plan.at;
  // Keep a jump or slide going while it is still safe.
  if (going < 0.45 && lost((t) => plan.input(t + going)) === 0) return plan.input(going);
  const best = PLANS.map((p) => [lost(p.input), p] as const).sort((a, b) => a[0] - b[0])[0]![1];
  plan.at = r.t;
  plan.input = best.input;
  return best.input(0);
}

/** Pixel runner played by a bot that jumps and slides through the first waves, from when they come in. */
export function runner(fps: number) {
  // 15 a second: moves are smooth between samples, and the card stays small.
  return themed(Math.min(fps, 15), 6, (dark) => {
    const r = start(layout(VIEW).ahead);
    const f = fx();
    const rnd = seeded(7);
    const ink = sentinel(dark);
    const plan = { at: -1, input: PLANS[0]!.input };
    const step1 = (dt: number) => {
      step(r, bot(r, plan), dt, rnd);
      react(f, r, ink, dt);
    };
    // Up to the second before the first wave reaches Dot.
    while (r.t < 4) step1(1 / 60);
    return (ctx, per, dt) => {
      for (let n = 0; n < per; n++) step1(dt);
      if (r.over) return null;
      paint(ctx, ink, r, f, VIEW, false);
      return r.score;
    };
  });
}
