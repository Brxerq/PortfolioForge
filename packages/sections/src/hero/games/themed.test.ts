import { describe, expect, it } from 'vitest';
import * as anvil from './anvil/rules';
import * as blocks from './blocks/rules';
import * as fold from './fold/rules';
import * as runner from './runner/rules';
import * as stack from './stack/rules';
import { STEP } from './canvas';

/** Runs `step` for `seconds` and says whether the round is still on. */
const run = (seconds: number, step: () => boolean) => {
  let on = true;
  for (let i = 0; i < seconds / STEP && on; i++) on = step();
  return on;
};

// The e2e test presses a few keys and then Pause, after up to 3 seconds: no round may end before.
describe('themed games: a round lasts more than 3 seconds', () => {
  it('runner, with jumps, ducks or nothing pressed', () => {
    for (const input of [
      { jump: false, duck: false },
      { jump: true, duck: false },
      { jump: false, duck: true }
    ]) {
      const r = runner.start();
      expect(run(3.2, () => runner.step(r, input, STEP))).toBe(true);
    }
  });

  it('runner hits a post it does not jump, and clears one it jumps', () => {
    const r = runner.start();
    expect(run(60, () => runner.step(r, { jump: false, duck: false }, STEP))).toBe(false);
    const j = runner.start();
    // Jump when a post is just ahead.
    run(4.5, () =>
      runner.step(
        j,
        { jump: j.obstacles.some((o) => o.x - j.dist - runner.RUNNER.x < 30 && o.x - j.dist > 0), duck: false },
        STEP
      )
    );
    expect(j.cleared).toBeGreaterThan(0);
  });

  it('runner types the command with the letters it picks up', () => {
    const r = runner.start();
    for (const ch of 'ls') {
      r.letter = { x: r.dist + runner.RUNNER.x, y: 2, ch };
      runner.step(r, { jump: false, duck: false }, STEP);
    }
    expect(r.log).toEqual(['ls']);
    expect(runner.command(r)).toBe('make');
    expect(runner.score(r)).toBe(runner.metres(r) + runner.RUN.bonus);
  });

  it('stack, with every move pressed', () => {
    const p = stack.start();
    for (const m of ['up', 'down'] as const) stack.move(p, m);
    expect(run(3.2, () => stack.step(p, STEP))).toBe(true);
    expect(p.lines.filter((l) => l.length)).toHaveLength(2);
    for (let i = 0; i < 2; i++) stack.move(p, 'push');
    expect(p.over).toBe(false);
  });

  it('stack clears a line only when its words make a whole command', () => {
    const p = stack.start(() => 0);
    p.lines[3] = ['git'];
    p.piece = { word: 'push', col: 16, row: 3 };
    stack.move(p, 'push');
    expect(p.cleared).toBe(1);
    expect(p.ran).toBe('git push');
    expect(p.lines[3]).toEqual([]);
    // A word that makes no command leaves a dead line, which stays.
    p.lines[2] = ['git'];
    p.piece = { word: 'test', col: 16, row: 2 };
    stack.move(p, 'push');
    expect(p.cleared).toBe(1);
    expect(p.lines[2]).toEqual(['git', 'test']);
    expect(stack.dead(p.lines[2]!)).toBe(true);
    expect(stack.dead(['npm'])).toBe(false);
  });

  it('stack words stop one space after the words on their line, and the round ends with no room', () => {
    const p = stack.start(() => 0);
    p.lines[3] = ['cd'];
    expect(stack.end(p.lines[3]!)).toBe(3);
    expect(stack.fits(p, { word: 'site', col: 2, row: 3 })).toBe(false);
    expect(stack.fits(p, { word: 'site', col: 3, row: 3 })).toBe(true);
    const full = Array<string>(Math.ceil(stack.PACK.cols / 4)).fill('ssh');
    for (let r = 0; r < stack.PACK.rows; r++) p.lines[r] = [...full];
    p.piece = { word: 'ls', col: stack.PACK.cols - 2, row: 0 };
    expect(stack.fits(p, p.piece)).toBe(false);
    stack.move(p, 'push');
    expect(p.over).toBe(true);
  });

  it('fold needs 2 or more folds per sheet, and folds as paper does', () => {
    for (let i = 0; i < fold.SHEETS.length; i++) expect(fold.par(fold.sheet(i))).toBeGreaterThanOrEqual(2);
    const s: fold.Sheet = {
      w: 5,
      h: 2,
      marks: [
        [0, 0],
        [4, 1]
      ]
    };
    expect(fold.fold(s, 'left')).toEqual({
      w: 3,
      h: 2,
      marks: [
        [1, 0],
        [2, 1]
      ]
    });
    expect(fold.fold(s, 'right')).toEqual({
      w: 3,
      h: 2,
      marks: [
        [0, 0],
        [1, 1]
      ]
    });
    expect(fold.fold(s, 'top')).toEqual({
      w: 5,
      h: 1,
      marks: [
        [0, 0],
        [4, 0]
      ]
    });
    expect(fold.met(fold.fold(fold.fold(s, 'top'), 'left'))).toBe(false);
    expect(fold.par(s)).toBe(3);
  });

  it('blocks, with wrong drops, keeps time', () => {
    const b = blocks.start();
    expect(run(3.2, () => (blocks.drop(b), blocks.step(b, STEP)))).toBe(true);
    expect(b.time).toBeLessThan(blocks.BLOCKS.time);
  });

  it('blocks places a slab that matches the target', () => {
    const b = blocks.start(() => 0);
    blocks.drop(b);
    run(1, () => blocks.step(b, STEP));
    expect(b.placed).toBe(1);
  });

  it('anvil, with strikes at the wrong time or none', () => {
    for (const hit of [true, false]) {
      const f = anvil.start('Hassaan');
      expect(run(3.2, () => (hit && anvil.strike(f), anvil.step(f, STEP)))).toBe(true);
    }
  });

  it('anvil forges a letter on a strike at the mark', () => {
    const f = anvil.start('Hassaan');
    f.sparks = [anvil.ANVIL.mark];
    expect(anvil.strike(f)).toBe(2);
    expect(f.done).toBe(1);
  });

  it('anvil splits a name into letters, without spaces, and copes with no letters', () => {
    expect(anvil.letters('Ha ssaan')).toEqual(['H', 'a', 's', 's', 'a', 'a', 'n']);
    expect(anvil.letters('حسان')).toHaveLength(4);
    expect(anvil.letters('  ')).toEqual(['*', '*', '*']);
  });
});
