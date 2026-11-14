// Plain text helpers for Terminal's layouts: a commit hash, a bar of block glyphs and the figlet name banner.

/** A short, stable hex hash of a text (FNV-1a, 32 bit), as git log prints a commit: 7 characters. */
export function shortHash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

/**
 * How many of `cells` cells a value fills: its share of the largest value. When the values differ by more than
 * 100 times, by their logarithms, so a small number still shows. A value above zero fills at least one cell.
 */
export function barCells(value: number, values: number[], cells = 10): number {
  const max = Math.max(0, ...values);
  if (value <= 0 || max <= 0) return 0;
  const min = Math.min(...values.filter((v) => v > 0));
  const share = max / min > 100 ? Math.log10(value + 1) / Math.log10(max + 1) : value / max;
  return Math.max(1, Math.round(share * cells));
}

/** A 3 by 5 pixel font of latin capitals and digits, our own: five rows of three, top to bottom; '#' is lit. */
const FONT: Record<string, string> = {
  A: '.#. #.# ### #.# #.#',
  B: '##. #.# ##. #.# ##.',
  C: '.## #.. #.. #.. .##',
  D: '##. #.# #.# #.# ##.',
  E: '### #.. ##. #.. ###',
  F: '### #.. ##. #.. #..',
  G: '.## #.. #.# #.# .##',
  H: '#.# #.# ### #.# #.#',
  I: '### .#. .#. .#. ###',
  J: '..# ..# ..# #.# .#.',
  K: '#.# #.# ##. #.# #.#',
  L: '#.. #.. #.. #.. ###',
  M: '#.# ### ### #.# #.#',
  N: '#.# ### ### ### #.#',
  O: '.#. #.# #.# #.# .#.',
  P: '##. #.# ##. #.. #..',
  Q: '.#. #.# #.# ##. .##',
  R: '##. #.# ##. #.# #.#',
  S: '.## #.. .#. ..# ##.',
  T: '### .#. .#. .#. .#.',
  U: '#.# #.# #.# #.# ###',
  V: '#.# #.# #.# #.# .#.',
  W: '#.# #.# ### ### #.#',
  X: '#.# #.# .#. #.# #.#',
  Y: '#.# #.# .#. .#. .#.',
  Z: '### ..# .#. #.. ###',
  '0': '### #.# #.# #.# ###',
  '1': '.#. ##. .#. .#. ###',
  '2': '##. ..# .#. #.. ###',
  '3': '##. ..# .#. ..# ##.',
  '4': '#.# #.# ### ..# ..#',
  '5': '### #.. ##. ..# ##.',
  '6': '.## #.. ### #.# ###',
  '7': '### ..# .#. .#. .#.',
  '8': '### #.# ### #.# ###',
  '9': '### #.# ### ..# ##.',
  '-': '... ... ### ... ...',
  '.': '... ... ... ... .#.',
  ' ': '... ... ... ... ...'
};

/** The longest name drawn as a banner; a longer one is plain bold text. */
export const BANNER_MAX = 14;

/**
 * The name as three lines of block glyphs (▀ ▄ █), two pixel rows per line, or null when it is too long or has a
 * letter the font does not have (any non-latin name): the layout then prints it plain.
 */
export function banner(name: string): string[] | null {
  const text = name.trim().toUpperCase();
  if (!text || text.length > BANNER_MAX) return null;
  const glyphs: string[] = [];
  for (const ch of text) {
    const g = FONT[ch];
    if (!g) return null;
    glyphs.push(g.replaceAll(' ', ''));
  }
  const pixel = (g: string, row: number, col: number) => row < 5 && g[row * 3 + col] === '#';
  const lines: string[] = [];
  for (let row = 0; row < 6; row += 2) {
    lines.push(
      glyphs
        .map((g) =>
          [0, 1, 2]
            .map((col) => {
              const top = pixel(g, row, col);
              const bottom = pixel(g, row + 1, col);
              return top && bottom ? '█' : top ? '▀' : bottom ? '▄' : ' ';
            })
            .join('')
        )
        .join(' ')
        .trimEnd()
    );
  }
  return lines;
}
