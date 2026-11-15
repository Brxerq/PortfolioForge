/** Length of a round, in seconds. The registry and the {marks} in the game's text read it: keep the name and the keys. */
export const SNAKE = { time: 75 } as const;

/** How the snake moves. */
export const FEEL = {
  /** Length at the start (posed in an S), and bugs on the field at once. */
  length: 8,
  bugs: 3,
  /** Seconds per cell at first, the least it gets to, and how much faster each bug makes it. */
  every: 0.14,
  fastest: 0.075,
  faster: 0.003,
  /** A bite does not count before this second, so no round ends in its first 3 seconds. */
  grace: 3.2,
  /** Cells across on a narrow (phone) field, and the cell size in units on the wide strip (about 35 by 8 cells). */
  phoneCols: 18,
  cell: 11,
  /** Seconds the end pose plays (the bite's burst, the board turning) before the result shows. */
  end: 0.5
} as const;
