import type { PixelMap } from '../pixels';

/**
 * The Pixel runner's pictures as pixel maps. Letters: f text colour, m muted (the far side, shade), a accent,
 * e an eye or a hole (the background colour), d the danger colour. Any other letter is empty.
 */
export const LETTERS = 'fmaed';

/** Dot's big head and scarf knot: the top 9 rows of every standing pose, 14 across. Facing right. */
const HEAD = [
  '...ffffffff...',
  '..ffffffffff..',
  '.ffffffffffff.',
  '.fffffffeffef.',
  '.fffffffeffef.',
  '.ffffffffffff.',
  '.mfffffffeeff.',
  '..mfffffffff..',
  '..aaaaaaaaa...'
];
/** Eyes shut (a blink) and squeezed (a hit). */
const BLINK = { 3: '.ffffffffffff.', 4: '.fffffffeffef.' };
const OUCH = { 3: '.ffffffffffff.', 4: '.ffffffeeeeef.' };

/** A whole pose: the head over 9 rows of body and legs, with some head rows changed (eyes, raised arms). */
const pose = (body: string[], rows: Record<number, string> = {}): PixelMap =>
  [...HEAD, ...body].map((row, y) => rows[y] ?? row);

/** The other foot forward: legs (body rows 4 and down) and arms (beside the body) change colour, near for far. */
const swap = (body: string[]) =>
  body.map((row, y) =>
    [...row]
      .map((ch, x) => (y >= 4 || (y >= 1 && y <= 3 && (x < 3 || x > 10)) ? ({ f: 'm', m: 'f' }[ch] ?? ch) : ch))
      .join('')
  );

// Half a stride: contact, down, passing. The other half is the same with the legs and arms the other way round.
// The body is 8 across; arms of 3 dots swing out beside it; shoes are in the accent colour.
const STRIDE = [
  [
    '...ffffffff...',
    '..fmfffffffm..',
    '.f.mfffffff.m.',
    'f..mfffffff..m',
    '....mm..ff....',
    '...mm....ff...',
    '..mm......ff..',
    '.mm........ff.',
    'aa.........aaa'
  ],
  [
    '...ffffffff...',
    '..fmfffffffm..',
    '..fmfffffff.m.',
    '.f.mfffffff.m.',
    '....mmfff.....',
    '...mm..ff.....',
    'ammm....ff....',
    'a.......ff....',
    '........aaa...'
  ],
  [
    '...ffffffff...',
    '..fmfffffffm..',
    '..fmfffffffm..',
    '..fmfffffffm..',
    '.....mfff.....',
    '....mm.ff.....',
    '..aam..ff.....',
    '.......ff.....',
    '.......aaa....'
  ]
];
export const RUN_FRAMES: PixelMap[] = [...STRIDE, ...STRIDE.map(swap)].map((body) => pose(body));
/** How far down Dot sits in each run frame, in cells: low as a foot takes the weight. */
export const RUN_BOB = [0, 1, 0, 0, 1, 0];

/** Arms thrown up beside the head: three dots each, with the first body row. */
const UP = { 7: 'm.mfffffffff.f', 8: 'm.aaaaaaaaa..f' };
export const JUMP_FRAMES: PixelMap[] = [
  // Up: knees tucked, arms thrown up.
  pose(
    [
      '.m.ffffffff.f.',
      '...ffffffff...',
      '...mfffffff...',
      '...mfffffff...',
      '....mmffff....',
      '...mm...ffa...',
      '...am..ff.a...',
      '.......aa.....',
      '..............'
    ],
    UP
  ),
  // Down: legs reaching for the floor, arms out for balance.
  pose([
    '...ffffffff...',
    'mmmfffffffffff',
    '...mfffffff...',
    '...mfffffff...',
    '....mm..ff....',
    '...mm....ff...',
    '..mm.....ff...',
    '.aa.......ff..',
    '..........aaa.'
  ])
];

const STILL = [
  '...ffffffff...',
  '..fffffffffm..',
  '..fmfffffffm..',
  '..fmfffffffm..',
  '....mm..ff....',
  '....mm..ff....',
  '....mm..ff....',
  '....mm..ff....',
  '...aaa..aaa...'
];
export const IDLE_FRAMES: PixelMap[] = [pose(STILL), pose(STILL, BLINK)];

export const HIT_FRAME: PixelMap = pose(
  [
    '.m.ffffffff.f.',
    '...ffffffff...',
    '...mfffffff...',
    '...mfffffff...',
    '...mm...ff....',
    '..mm.....ff...',
    '.mm.......ff..',
    'aa.........aa.',
    '..............'
  ],
  { ...OUCH, ...UP }
);

/** Feet first along the floor, leaning back on one hand: 20 by 12 cells. */
const slide = (arm: string, legs: string, heel: string): PixelMap => [
  ...HEAD.map((row) => `${row}......`),
  arm,
  legs,
  heel
];
export const SLIDE_FRAMES: PixelMap[] = [
  slide('...ffffffffff.......', '..mmffffffffffffff.a', '.m...mmmmmmmmmmmmaaa'),
  slide('...fffffffffff......', '..mmfffffffffffffffa', '.m...mmmmmmmmmmmmmaa')
];

/** A pixel bug, crawling left: feelers, a big white eye, a striped shell and six legs, two steps. */
export const BUG_FRAMES: PixelMap[] = [
  [
    'm...........',
    '.m..dddddd..',
    '..dddmddmdd.',
    '.ffddmddmddd',
    '.fedddddddd.',
    '..ddddddddd.',
    '..m.m..m.m..',
    '.m..m.m...m.'
  ],
  [
    '.m..........',
    'm...dddddd..',
    '..dddmddmdd.',
    '.ffddmddmddd',
    '.fedddddddd.',
    '..ddddddddd.',
    '...m.m..m.m.',
    '..m..m..m..m'
  ]
];

/** An error post: a sign with a cross on a pole, its lamp blinking. Two frames. */
const post = (lamp: string, cross: string): PixelMap => [
  `...${lamp}${lamp}${lamp}...`,
  'ddddddddd',
  'd.......d',
  `d.${cross}...${cross}.d`,
  `d..${cross}.${cross}..d`,
  `d...${cross}...d`,
  `d..${cross}.${cross}..d`,
  `d.${cross}...${cross}.d`,
  'd.......d',
  'ddddddddd',
  '....m....',
  '....m....',
  '....m....',
  '....m....',
  '...mmm...',
  '.mmmmmmm.'
];
export const POST_FRAMES: PixelMap[] = [post('a', 'f'), post('.', 'd')];

/** A drone: two rotors, a body with a lens, a blinking light under it. Two frames. */
export const DRONE_FRAMES: PixelMap[] = [
  [
    'mmmmm....mmmmm',
    '...f......f...',
    '..ffffffffff..',
    '.fefffffffffm.',
    '..ffffffffff..',
    '...f......f...',
    '......dd......'
  ],
  [
    '.mmm......mmm.',
    '...f......f...',
    '..ffffffffff..',
    '.fefffffffffm.',
    '..ffffffffff..',
    '...f......f...',
    '......aa......'
  ]
];

/** A byte: an accent gem with a bright core, turning (face on, then edge on). */
export const BYTE_FRAMES: PixelMap[] = [
  ['...a...', '..aaa..', '.aafaa.', 'aafffaa', '.aafaa.', '..aaa..', '...a...'],
  ['...a...', '...a...', '..afa..', '..afa..', '..afa..', '...a...', '...a...']
];
