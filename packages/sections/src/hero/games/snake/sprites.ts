import type { PixelMap } from '../pixels';

/**
 * The snake in dot-matrix, like the bug and the page's portrait: 5 by 5 dots a cell. Letters as the runner's
 * (a accent, m muted, f text colour, e background). Plain beads, and every third one a band with a dark core.
 */
export const BEAD = ['.aaa.', 'aaaaa', 'aaaaa', 'aaaaa', '.aaa.'];
export const BAND = ['.aaa.', 'ammma', 'ammma', 'ammma', '.aaa.'];
/** The head, 7 by 7 dots, facing right: two white eyes with pupils to the front. */
export const HEAD = ['.aaaaa.', 'aaaaffa', 'aaaafea', 'aaaaaaa', 'aaaafea', 'aaaaffa', '.aaaaa.'];
/** Eyes shut and content (time is up), or crossed out after a bite. */
export const HEAD_DONE = ['.aaaaa.', 'aaaaaaa', 'aaaamma', 'aaaaaaa', 'aaaamma', 'aaaaaaa', '.aaaaa.'];
export const HEAD_BIT = ['.aaaaa.', 'aaafafa', 'aaaafaa', 'aaafafa', 'aaaafaa', 'aaafafa', '.aaaaa.'];
/** After a bite the snake goes grey. */
const grey = (map: PixelMap, core = 'm'): PixelMap => map.map((row) => row.replace(/m/g, core).replace(/a/g, 'm'));
export const BEAD_GREY = grey(BEAD);
export const BAND_GREY = grey(BAND, 'e');
export const HEAD_BIT_GREY = grey(HEAD_BIT);
