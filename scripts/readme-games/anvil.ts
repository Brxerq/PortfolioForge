import { paint } from '../../packages/sections/src/hero/games/anvil/game';
import { ANVIL, start, step, strike } from '../../packages/sections/src/hero/games/anvil/rules';
import { VIEW, sentinel, themed } from './themed';

/** Letters the card swaps for the person's own: the plate is recorded 12 letters long, the most it holds. */
export const SLOTS = 12;
export const slot = (i: number) => String.fromCharCode(0xe000 + i);

/**
 * The name forge played by a bot that strikes as each spark reaches the mark: three letters forged, from just
 * before the first spark comes in to a moment after the third strike.
 */
export function anvil(fps: number) {
  return themed(Math.min(fps, 15), 6, (dark) => {
    const f = start('x');
    f.letters = Array.from({ length: SLOTS }, (_, i) => slot(i));
    const ink = sentinel(dark);
    let after = -1;
    let t = 0;
    const step1 = (dt: number) => {
      t += dt;
      step(f, dt);
      if (f.sparks.some((x) => x >= ANVIL.mark - 0.005)) strike(f);
    };
    while (t < 1.2) step1(1 / 60);
    return (ctx, per, dt) => {
      for (let n = 0; n < per; n++) step1(dt);
      if (f.done >= 3 && after < 0) after = t;
      if (after >= 0 && t - after > 0.8) return null;
      paint(ctx, ink, f, VIEW, '');
      return f.score;
    };
  });
}
