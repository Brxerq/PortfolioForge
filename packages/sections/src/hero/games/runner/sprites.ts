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

/** The other foot forward: legs (rows 13 and down) and arms (beside the body) change colour, near for far. */
const swap = (body: string[]) =>
  body.map((row, y) =>
    [...row]
      .map((ch, x) => (y >= 4 || ((y === 1 || y === 2) && (x < 4 || x > 9)) ? ({ f: 'm', m: 'f' }[ch] ?? ch) : ch))
      .join('')
  );

// Half a stride: contact, down, passing. The other half is the same with the legs and arms the other way round.
const STRIDE = [
  [
    '....ffffff....',
    '...fffffffm...',
    '..f.mfffff.m..',
    '....mfffff....',
    '.....mmff.....',
    '....mm..ff....',
    '...mm....ff...',
    '..mm......ff..',
    '.mm.......fff.'
  ],
  [
    '....ffffff....',
    '...fffffff....',
    '....mffffffm..',
    '....mfffff....',
    '.....mfff.....',
    '....mm.ff.....',
    '..mmm...ff....',
    '..m.....ff....',
    '........fff...'
  ],
  [
    '....ffffff....',
    '....fffffff...',
    '....mffffff...',
    '....mfffff....',
    '.....mfff.....',
    '...mmm.ff.....',
    '..mm...ff.....',
    '.......ff.....',
    '.......fff....'
  ]
];
export const RUN_FRAMES: PixelMap[] = [...STRIDE, ...STRIDE.map(swap)].map((body) => pose(body));
/** How far down Dot sits in each run frame, in cells: low as a foot takes the weight. */
export const RUN_BOB = [0, 1, 0, 0, 1, 0];

/** Arms thrown up beside the head. */
const UP = { 8: '.maaaaaaaaaf..' };
export const JUMP_FRAMES: PixelMap[] = [
  // Up: knees tucked, arms thrown up.
  pose(
    [
      '..m.ffffff.f..',
      '...mfffffff...',
      '....mfffff....',
      '....mfffff....',
      '....mmffff....',
      '...mm...fff...',
      '....mm.ff.....',
      '.....m........',
      '..............'
    ],
    UP
  ),
  // Down: legs reaching for the floor, arms out for balance.
  pose([
    '....ffffff....',
    '.mmmfffffffff.',
    '....mfffff....',
    '....mfffff....',
    '.....mmff.....',
    '.....m..ff....',
    '....mm...ff...',
    '....m.....f...',
    '..........ff..'
  ])
];

const STILL = [
  '....ffffff....',
  '...mfffffff...',
  '...mmffffff...',
  '....mfffff.f..',
  '.....mm.ff....',
  '.....mm.ff....',
  '.....mm.ff....',
  '.....mm.ff....',
  '....mmm.fff...'
];
export const IDLE_FRAMES: PixelMap[] = [pose(STILL), pose(STILL, BLINK)];

export const HIT_FRAME: PixelMap = pose(
  [
    '..m.ffffff.f..',
    '...mfffffff...',
    '....mfffff....',
    '....mfffff....',
    '....mm..ff....',
    '...mm....ff...',
    '..mm......ff..',
    '..m........f..',
    '..............'
  ],
  { ...OUCH, ...UP }
);

/** Feet first along the floor, leaning back on one hand: 20 by 12 cells. */
const slide = (legs: string, heel: string): PixelMap => [
  ...HEAD.map((row) => `${row}......`),
  '....ffffffff........',
  legs,
  heel
];
export const SLIDE_FRAMES: PixelMap[] = [
  slide('...mmfffffffffffff..', '..m..mmmmmmmmmmmmmff'),
  slide('...mmffffffffffffff.', '..m..mmmmmmmmmmmmm.f')
];

/** A pixel bug, crawling left: shell, stripes, an eye, legs. Two steps. */
export const BUG_FRAMES: PixelMap[] = [
  ['d..........', '.d..ddddd..', '.ddddmdmddd', 'eddmdddmddd', '.ddddddddd.', 'd..d...d..d'],
  ['.d.........', 'd...ddddd..', '.dddmdmdddd', 'edddmdddmdd', '.ddddddddd.', '.d...d...d.']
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
