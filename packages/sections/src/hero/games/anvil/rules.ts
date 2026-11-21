/**
 * The name forge's rules, without drawing. Sparks run along a bar, left to right (positions 0 to 1). A strike while
 * a spark is near the mark forges the lit letter of the name; a spark that gets past the mark costs a life.
 */
export const ANVIL = {
  lives: 3,
  /** Where the mark is on the bar. */
  mark: 0.7,
  /** A strike this near the mark is perfect (2 points); this near is good (1 point). */
  perfect: 0.04,
  good: 0.09,
  /** Bar lengths per second at first, and the speed-up per letter forged. */
  speed: 0.35,
  faster: 1.03,
  /** Seconds between sparks. */
  gap: 1.1,
  /** Seconds the hammer is cold after a strike with no spark near the mark; a strike in that time starts it again. */
  cool: 0.8,
  /** At most this many letters of a long name. */
  letters: 12
} as const;

export type Forge = {
  letters: string[];
  /** Letters forged so far, from the first. */
  done: number;
  sparks: number[];
  /** Time to the next spark. */
  wait: number;
  speed: number;
  lives: number;
  /** Seconds the hammer stays cold after a strike that missed: a strike now does nothing. */
  cool: number;
  score: number;
  /** Set for one step by a spark that got past (for the live text). */
  missed: boolean;
  over: boolean;
};

/** The letters of a name to forge: grapheme by grapheme, without spaces. A name with no letters forges stars,
 * one of 1 or 2 letters repeats them up to 3. */
export function letters(name: string): string[] {
  const seg = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter() : null;
  const all = seg ? [...seg.segment(name)].map((s) => s.segment) : [...name];
  const kept = all.filter((g) => /[\p{L}\p{N}]/u.test(g)).slice(0, ANVIL.letters);
  if (!kept.length) return ['*', '*', '*'];
  // A name of 1 or 2 letters repeats them, so a round has at least 3 strikes and does not end at once.
  return Array.from({ length: Math.max(3, kept.length) }, (_, i) => kept[i % kept.length]!);
}

export const start = (name: string): Forge => ({
  letters: letters(name),
  done: 0,
  sparks: [],
  wait: 0,
  speed: ANVIL.speed,
  lives: ANVIL.lives,
  cool: 0,
  score: 0,
  missed: false,
  over: false
});

/**
 * A strike. Returns the points it made: 0 when no spark was near the mark. Such a strike cools the hammer, so
 * striking over and over misses the sparks instead of forging the name.
 */
export function strike(f: Forge): number {
  if (f.over) return 0;
  if (f.cool > 0) {
    f.cool = ANVIL.cool;
    return 0;
  }
  let best = -1;
  for (let i = 0; i < f.sparks.length; i++)
    if (best < 0 || Math.abs(f.sparks[i]! - ANVIL.mark) < Math.abs(f.sparks[best]! - ANVIL.mark)) best = i;
  const d = best < 0 ? 1 : Math.abs(f.sparks[best]! - ANVIL.mark);
  if (d > ANVIL.good) {
    f.cool = ANVIL.cool;
    return 0;
  }
  f.sparks.splice(best, 1);
  const points = d <= ANVIL.perfect ? 2 : 1;
  f.score += points;
  f.done++;
  f.speed *= ANVIL.faster;
  if (f.done === f.letters.length) f.over = true;
  return points;
}

/** One step of `dt` seconds. Returns false once the name is forged or the lives are gone. */
export function step(f: Forge, dt: number): boolean {
  if (f.over) return false;
  f.missed = false;
  f.cool = Math.max(0, f.cool - dt);
  f.wait -= dt;
  if (f.wait <= 0) {
    f.sparks.push(0);
    f.wait += ANVIL.gap;
  }
  f.sparks = f.sparks.map((x) => x + f.speed * dt);
  const before = f.sparks.length;
  f.sparks = f.sparks.filter((x) => x <= ANVIL.mark + ANVIL.good);
  const lost = before - f.sparks.length;
  if (lost) {
    f.lives = Math.max(0, f.lives - lost);
    f.missed = true;
  }
  if (f.lives === 0) f.over = true;
  return !f.over;
}
