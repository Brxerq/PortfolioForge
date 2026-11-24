/** How Poster chase plays. Speeds are in cells a second. */
export const CHASE = {
  /** Lives at the start. */
  lives: 3,
  /** Erasers on the board, and the seconds each waits in its corner before it starts (the first 3 seconds are safe). */
  erasers: 3,
  wait: [3.2, 4.4, 5.6],
  /** The stamp's speed, the erasers' speed (it grows with each cleared board) and their speed while they run. */
  speed: 7,
  eraser: 5.2,
  faster: 0.5,
  scared: 3.2,
  /** Seconds a paint can scares the erasers, and the last seconds they blink before they turn back. */
  fright: 5,
  blink: 1.5,
  /** Seconds a caught eraser stays off the board before it comes back from its corner. */
  back: 3,
  /** Seconds the board holds still after a life is lost, before the next try. */
  hold: 1,
  /** Points for a dot, a paint can and an eraser. */
  dot: 1,
  can: 5,
  caught: 10,
  /** Cells across on a narrow (phone) field, and the cell size in units on the wide strip. */
  phoneCols: 15,
  cell: 8,
  /** Seconds the end pose plays before the result shows. */
  end: 0.6
} as const;
