export const PUZZLE = { side: 3, tiles: 9 } as const;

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
