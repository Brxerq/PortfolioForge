/** Hearts at the start of a run. The registry and the {marks} in the game's text read it: keep the name and the keys. */
export const RUN = { lives: 3 } as const;

/** How the run feels, in drawing units (y is the height above the floor) and seconds. */
export const FEEL = {
  /** Running speed at the start, the most it grows to, and how much it grows per second. */
  speed: 110,
  top: 300,
  faster: 3.2,
  /** Units per metre on the score. */
  metre: 16,
  /** Pull down, the jump's start speed, and the speed a jump is cut to when Jump is let go on the way up. */
  gravity: 1050,
  jump: 315,
  cut: 120,
  /** No hazard comes in before this second; the first reaches Dot about 3 seconds later, so no run ends in its first 3. */
  calm: 2.2,
  /** Seconds without harm after a hit, and of the hit pose. */
  safe: 1.3,
  hurt: 0.45,
  /** Drones fly from this second on. */
  drones: 6,
  /** Points for a byte. */
  byte: 10,
  /** Seconds the end pose plays (the last hit's tumble and dust) before the result shows. */
  end: 0.65
} as const;

/** Dot's box: standing, and low in a slide. Narrower than the drawing, so a near miss is a miss. */
export const DOT = { w: 12, h: 25, slideW: 20, slideH: 15 } as const;

/** The hazards and the byte: size in units, and the height of the bottom above the floor. */
export const THINGS = {
  bug: { w: 16, h: 10, y: 0 },
  post: { w: 11, h: 23, y: 0 },
  drone: { w: 21, h: 9, y: 19 },
  byte: { w: 9, h: 9, y: 0 }
} as const;
