import { describe, expect, it } from 'vitest';
import { STEP } from '../canvas';
import * as anvil from './rules';

/** Runs `step` for `seconds` and says whether the round is still on. */
const run = (seconds: number, step: () => boolean) => {
  let on = true;
  for (let i = 0; i < seconds / STEP && on; i++) on = step();
  return on;
};

// The e2e test presses a few keys and then Pause, after up to 3 seconds: no round may end before.
describe('anvil', () => {
  it('lasts more than 3 seconds, with strikes at the wrong time or none', () => {
    for (const hit of [true, false]) {
      const f = anvil.start('Hassaan');
      expect(run(3.2, () => (hit && anvil.strike(f), anvil.step(f, STEP)))).toBe(true);
    }
  });

  it('forges a letter on a strike at the mark', () => {
    const f = anvil.start('Hassaan');
    f.sparks = [anvil.ANVIL.mark];
    expect(anvil.strike(f)).toBe(2);
    expect(f.done).toBe(1);
  });

  it('splits a name into letters, without spaces, and copes with no letters', () => {
    expect(anvil.letters('Ha ssaan')).toEqual(['H', 'a', 's', 's', 'a', 'a', 'n']);
    expect(anvil.letters('حسان')).toHaveLength(4);
    expect(anvil.letters('  ')).toEqual(['*', '*', '*']);
  });
});
