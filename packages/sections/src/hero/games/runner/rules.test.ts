import { describe, expect, it } from 'vitest';
import { STEP } from '../canvas';
import { FEEL, RUN, THINGS } from './config';
import { metres, PATTERNS, start, step, touches, type Input, type Run, type Thing } from './rules';

const none: Input = { jump: false, hold: false, slide: false };
const thing = (kind: Thing['kind'], x = 0): Thing => ({ kind, x, y: THINGS[kind].y, t: 0, hit: false });
/** Runs `seconds` with `input` (a function of the step number) and says whether the round is still on. */
const run = (r: Run, seconds: number, input: (i: number) => Input = () => none, rnd = () => 0.5) => {
  let on = true;
  for (let i = 0; i < seconds / STEP && on; i++) on = step(r, input(i), STEP, rnd);
  return on;
};

// The e2e test presses a few keys and then Pause, after up to 3 seconds: no round may end before.
describe('runner', () => {
  it('lasts more than 3 seconds with every input or none, and nothing comes before the calm is over', () => {
    const inputs: ((i: number) => Input)[] = [
      () => none,
      () => ({ jump: true, hold: true, slide: false }),
      () => ({ jump: false, hold: false, slide: true }),
      (i) => ({ jump: i % 7 === 0, hold: i % 3 === 0, slide: i % 5 === 0 })
    ];
    for (const input of inputs) {
      const r = start();
      expect(run(r, 3.2, input)).toBe(true);
      expect(r.lives).toBe(RUN.lives);
    }
    const r = start();
    run(r, FEEL.calm - 0.1);
    expect(r.things).toHaveLength(0);
  });

  it('hits a bug or a post on the floor, and a jump clears them', () => {
    for (const kind of ['bug', 'post'] as const) {
      const r = start();
      expect(touches(r, thing(kind))).toBe(true);
      r.y = 30;
      expect(touches(r, thing(kind))).toBe(false);
    }
  });

  it('hits a drone standing, and a slide goes under it', () => {
    const r = start();
    expect(touches(r, thing('drone'))).toBe(true);
    r.slide = true;
    expect(touches(r, thing('drone'))).toBe(false);
  });

  it('a jump goes high enough for a post and lands again', () => {
    const r = start();
    let top = 0;
    run(r, 1.2, (i) => ({ jump: i === 0, hold: true, slide: false }));
    for (let i = 0, s = start(); i < 60; i++) {
      step(s, { jump: i === 0, hold: true, slide: false }, STEP);
      top = Math.max(top, s.y);
    }
    expect(top).toBeGreaterThan(THINGS.post.h + 10);
    expect(r.y).toBe(0);
  });

  it('a hit costs a heart, then gives a moment without harm', () => {
    const r = start();
    r.things = [thing('bug', 0), thing('post', 4)];
    step(r, none, STEP);
    expect(r.lives).toBe(RUN.lives - 1);
    expect(r.happened.map((h) => h.kind)).toContain('hit');
    step(r, none, STEP);
    expect(r.lives).toBe(RUN.lives - 1);
  });

  it('a byte scores 10 and goes', () => {
    const r = start();
    r.things = [thing('byte', 0)];
    step(r, none, STEP);
    expect(r.bytes).toBe(1);
    expect(r.score).toBe(FEEL.byte);
    expect(r.things).toHaveLength(0);
  });

  it('ends after the last heart, and counts metres', () => {
    const r = start();
    for (let i = 0; i < RUN.lives; i++) {
      r.safe = 0;
      r.things = [thing('post', 0)];
      step(r, none, STEP);
    }
    expect(r.over).toBe(true);
    // The end pose plays out, with the world standing still, before the round reports it is over.
    const dist = r.dist;
    expect(step(r, none, STEP)).toBe(true);
    for (let i = 0; i < FEEL.end / STEP; i++) step(r, none, STEP);
    expect(step(r, none, STEP)).toBe(false);
    expect(r.dist).toBe(dist);
    // Knocked out at the top of a jump, Dot lands before the end pose holds.
    const high = start();
    high.y = 47;
    high.vy = 0;
    high.lives = 0;
    high.over = true;
    let on = true;
    for (let i = 0; i < 300 && on; i++) on = step(high, none, STEP);
    expect(on).toBe(false);
    expect(high.y).toBe(0);
    const far = start();
    far.dist = 412 * FEEL.metre + 1;
    expect(metres(far)).toBe(412);
  });

  it('standing still ends the run, and the first hit comes after 3 seconds, also on a narrow phone field', () => {
    for (const ahead of [360, 260, 150]) {
      const r = start(ahead);
      let first = 0;
      for (let i = 0; i < 120 / STEP && !r.over; i++) {
        step(r, none, STEP, () => 0.5);
        if (!first && r.lives < RUN.lives) first = r.t;
      }
      expect(r.over).toBe(true);
      expect(first).toBeGreaterThan(3.2);
    }
  });
  it('unlocks combinations and never repeats the previous wave, even with a fixed random source', () => {
    for (const time of [3, 8, 20, 40]) {
      const r = start();
      r.t = time;
      r.safe = Infinity;
      const seen = new Set<number>();
      for (let i = 0; i < 20; i++) {
        const previous = r.pattern;
        r.next = 0;
        r.things = [];
        step(r, none, STEP, () => 0.5);
        expect(r.pattern).not.toBe(previous);
        seen.add(r.pattern);
        const last = PATTERNS[r.pattern]!.at(-1)![1] * r.speed;
        expect(r.next - last).toBeGreaterThan(r.speed * 0.85);
      }
      expect(seen.size).toBeGreaterThan(1);
      if (time >= 20) expect([...seen].some((id) => PATTERNS[id]!.length > 1)).toBe(true);
    }
    const r = start();
    r.safe = Infinity;
    run(r, 45);
    expect(r.speed).toBeGreaterThan(240);
  });
});
