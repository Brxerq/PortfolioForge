/** Balls at the start, and blocks in the wall. The registry and the {marks} in the game's text read it: keep the name and the keys. */
export const BREAKER = { balls: 3, blocks: 48 } as const;

/**
 * The six block fills and the colour printed on each, as CSS colours: Studio's poster fills (`--studio-tile-N` and
 * its `-fg`), or outside Studio three clear tones of the page (the accent, the text colour, the muted text colour).
 * The game and its poster both use them.
 */
export const TONES: [fill: string, on: string][] = (
  [
    ['--accent', '--accent-fg'],
    ['--fg', '--bg'],
    ['--fg-muted', '--bg'],
    ['--accent', '--accent-fg'],
    ['--fg', '--bg'],
    ['--fg-muted', '--bg']
  ] as const
).map(([fill, on], i) => [`var(--studio-tile-${i + 1}, var(${fill}))`, `var(--studio-tile-${i + 1}-fg, var(${on}))`]);

/** The tile of block (i, j): a diagonal poster pattern, so neighbours differ. */
export const tileOf = (i: number, j: number) => (i * 2 + j * 3 + ((i * j) % 2)) % 6;

/** The shape printed on block (i, j): 0 a dot, 2 a bar, 4 a quarter circle, 5 three stripes, else none. */
export const glyphOf = (i: number, j: number) => (i * 3 + j * 5) % 7;
