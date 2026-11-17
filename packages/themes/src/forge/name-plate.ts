import { svgFile } from '../svg-file';
import type { ColorTokens } from '../types';

/*
 * The Forge name plate as a picture file. On the page the name is text in the Geist Pixel Square font; a
 * file on a slide has no font, so the letters are drawn here as pixels: capitals, 5 wide and 7 high, one
 * string per letter with its seven rows. Drawn in this repo (MIT); the shapes are not the font's.
 */
// prettier-ignore
export const PLATE_GLYPHS: Record<string, string> = {
  A: '.###. #...# #...# ##### #...# #...# #...#',
  B: '####. #...# #...# ####. #...# #...# ####.',
  C: '.###. #...# #.... #.... #.... #...# .###.',
  D: '####. #...# #...# #...# #...# #...# ####.',
  E: '##### #.... #.... ####. #.... #.... #####',
  F: '##### #.... #.... ####. #.... #.... #....',
  G: '.###. #...# #.... #.### #...# #...# .###.',
  H: '#...# #...# #...# ##### #...# #...# #...#',
  I: '##### ..#.. ..#.. ..#.. ..#.. ..#.. #####',
  J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
  K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
  L: '#.... #.... #.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#',
  N: '#...# ##..# #.#.# #..## #...# #...# #...#',
  O: '.###. #...# #...# #...# #...# #...# .###.',
  P: '####. #...# #...# ####. #.... #.... #....',
  Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
  R: '####. #...# #...# ####. #.#.. #..#. #...#',
  S: '.#### #.... #.... .###. ....# ....# ####.',
  T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
  U: '#...# #...# #...# #...# #...# #...# .###.',
  V: '#...# #...# #...# #...# #...# .#.#. ..#..',
  W: '#...# #...# #...# #.#.# #.#.# ##.## #...#',
  X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
  Z: '##### ....# ...#. ..#.. .#... #.... #####',
  0: '.###. #...# #..## #.#.# ##..# #...# .###.',
  1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
  2: '.###. #...# ....# ...#. ..#.. .#... #####',
  3: '####. ....# ....# .###. ....# ....# ####.',
  4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
  5: '##### #.... ####. ....# ....# #...# .###.',
  6: '.###. #.... #.... ####. #...# #...# .###.',
  7: '##### ....# ...#. ..#.. ..#.. ..#.. ..#..',
  8: '.###. #...# #...# .###. #...# #...# .###.',
  9: '.###. #...# #...# .#### ....# ....# .###.',
  ' ': '..... ..... ..... ..... ..... ..... .....',
  '.': '..... ..... ..... ..... ..... ..... ..#..',
  ',': '..... ..... ..... ..... ..... ..#.. .#...',
  '-': '..... ..... ..... ##### ..... ..... .....',
  "'": '..#.. ..#.. ..... ..... ..... ..... .....',
  '&': '.##.. #..#. #..#. .##.. #.#.# #..#. .##.#'
};
/** Drawn for a character with no letter above, so it is seen and never dropped. */
const UNKNOWN = '##### #...# #...# #...# #...# #...# #####';
const PAD = 3;

/** The name in capitals, as the plate shows it. Accents come off: the letters above have none. */
const plateLetters = (name: string) => [...name.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()];

/** The characters of a name that the plate cannot draw (it shows a box for each). */
export const namePlateUnknown = (name: string) => plateLetters(name).filter((ch) => !(ch in PLATE_GLYPHS));

/**
 * The name's pixels as one path, `pad` pixels in from the top left, with its size in pixels without the pad.
 * Each run of pixels in a row is one piece of the path.
 */
export function namePlatePath(name: string, pad = 0) {
  const letters = plateLetters(name);
  let d = '';
  letters.forEach((ch, i) =>
    (PLATE_GLYPHS[ch] ?? UNKNOWN).split(' ').forEach((row, y) => {
      for (const run of row.matchAll(/#+/g)) {
        d += `M${pad + i * 6 + run.index} ${pad + y}h${run[0].length}v1h-${run[0].length}z`;
      }
    })
  );
  return { d, width: Math.max(1, letters.length * 6 - 1), height: 7 };
}

/**
 * The name plate as a standalone SVG file: the name in pixel capitals in the text colour, on the page
 * colour.
 * shortcut: Latin capitals, digits and . , - ' & only; other characters draw as a box. Add letters to PLATE_GLYPHS when a name needs them.
 */
export function namePlateSvg(name: string, tokens: ColorTokens): string {
  const plate = namePlatePath(name, PAD);
  const width = PAD * 2 + plate.width;
  const height = PAD * 2 + plate.height;
  return svgFile({
    width,
    height,
    title: name,
    pixel: true,
    body: `<rect width="${width}" height="${height}" fill="${tokens.bg}"/><path fill="${tokens.fg}" d="${plate.d}"/>`
  });
}
