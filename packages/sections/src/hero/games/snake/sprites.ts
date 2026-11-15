import type { PixelMap } from '../pixels';

/**
 * The snake in dot-matrix, like the bug and the page's portrait: 5 by 5 dots a cell. Letters as the runner's
 * (a accent, m muted, f text colour, e background). The body is banded: every second bead is in the accent colour.
 */
export const BEAD = ['.fff.', 'fffff', 'fffff', 'fffff', '.fff.'];
export const BAND = ['.aaa.', 'aaaaa', 'aaaaa', 'aaaaa', '.aaa.'];
/** The head, 8 dots long (1.6 cells) and 9 across, facing right: two big eyes, dark with a bright pupil. */
export const HEAD = [
  '..aaaa..',
  '.aaaeee.',
  'aaaaefea',
  'aaaaeeea',
  'aaaaaaaa',
  'aaaaeeea',
  'aaaaefea',
  '.aaaeee.',
  '..aaaa..'
];
/** Eyes shut and content (time is up), or crossed out after a bite. */
export const HEAD_DONE = [
  '..aaaa..',
  '.aaaaaa.',
  'aaaaaaaa',
  'aaaammma',
  'aaaaaaaa',
  'aaaammma',
  'aaaaaaaa',
  '.aaaaaa.',
  '..aaaa..'
];
export const HEAD_BIT = [
  '..aaaa..',
  '.aaafaf.',
  'aaaaafaa',
  'aaaafafa',
  'aaaaaaaa',
  'aaaafafa',
  'aaaaafaa',
  '.aaafaf.',
  '..aaaa..'
];
/** After a bite the snake goes grey; the bands keep a dark core so the stripes still show. */
const grey = (map: PixelMap): PixelMap => map.map((row) => row.replace(/[af]/g, 'm'));
export const BEAD_GREY = grey(BEAD);
export const BAND_GREY = grey(BAND).map((row, y) =>
  y >= 1 && y <= 3 ? `m${row.slice(1, 4).replace(/m/g, 'e')}m` : row
);
export const HEAD_BIT_GREY = HEAD_BIT.map((row) => row.replace(/a/g, 'm'));
