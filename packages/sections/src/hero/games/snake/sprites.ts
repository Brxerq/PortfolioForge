import type { PixelMap } from '../pixels';

/**
 * The snake in dot-matrix, like the bug and the page's portrait: 5 by 5 dots a cell. Letters as the runner's
 * (a accent, m muted, f text colour, e background). The body is banded: every second bead is in the accent colour.
 */
export const BEAD = ['.fff.', 'fffff', 'fffff', 'fffff', '.fff.'];
export const BAND = ['.aaa.', 'aaaaa', 'aaaaa', 'aaaaa', '.aaa.'];
/** The head, 8 dots long (1.6 cells) and 9 across, facing right: two big eyes, light with a dark pupil, rimmed. */
export const HEAD = [
  '.aaaaaa.',
  'aaaafffa',
  'aaaafefa',
  'aaaafffa',
  'aaaaaaaa',
  'aaaafffa',
  'aaaafefa',
  'aaaafffa',
  '.aaaaaa.'
];
/** Eyes shut and content (time is up), or crossed out after a bite. */
export const HEAD_DONE = [
  '.aaaaaa.',
  'aaaaaaaa',
  'aaaafffa',
  'aaaaaaaa',
  'aaaaaaaa',
  'aaaaaaaa',
  'aaaafffa',
  'aaaaaaaa',
  '.aaaaaa.'
];
export const HEAD_BIT = [
  '.aaaaaa.',
  'aaaaefea',
  'aaaafefa',
  'aaaaefea',
  'aaaaaaaa',
  'aaaaefea',
  'aaaafefa',
  'aaaaefea',
  '.aaaaaa.'
];
/** After a bite the snake goes grey; the bands keep a dark core so the stripes still show. */
const grey = (map: PixelMap): PixelMap => map.map((row) => row.replace(/[af]/g, 'm'));
export const BEAD_GREY = grey(BEAD);
export const BAND_GREY = grey(BAND).map((row, y) =>
  y >= 1 && y <= 3 ? `m${row.slice(1, 4).replace(/m/g, 'e')}m` : row
);
/** The bitten head keeps its shape and its light eyes, each crossed out in the background colour. */
export const HEAD_BIT_GREY = HEAD_BIT.map((row) => row.replace(/a/g, 'm'));
