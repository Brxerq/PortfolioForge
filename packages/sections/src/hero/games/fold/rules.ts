/**
 * The paper fold's rules, without drawing. A ruled sheet of w by h cells has two ink marks. Folding an edge lays
 * that edge's half (the smaller half on an odd count) over the rest. The sheet is done when the marks meet.
 */
export type Edge = 'left' | 'right' | 'top' | 'bottom';
export const EDGES: readonly Edge[] = ['left', 'right', 'top', 'bottom'];
type Point = readonly [x: number, y: number];
export type Sheet = { w: number; h: number; marks: readonly [Point, Point] };

/** The sheets of a round, in cells. */
export const SHEETS = [
  { w: 8, h: 4 },
  { w: 12, h: 4 },
  { w: 16, h: 6 }
] as const;

export function canFold(s: Sheet, e: Edge) {
  return e === 'left' || e === 'right' ? s.w > 1 : s.h > 1;
}

export function fold(s: Sheet, e: Edge): Sheet {
  if (!canFold(s, e)) return s;
  const side = e === 'left' || e === 'right';
  const n = side ? s.w : s.h;
  const near = e === 'left' || e === 'top';
  // The fold line, `f` cells from the start. The folded half is mirrored onto the half that stays.
  const f = near ? Math.floor(n / 2) : Math.ceil(n / 2);
  const map = (v: number) => (near ? (v < f ? f - 1 - v : v - f) : v >= f ? 2 * f - 1 - v : v);
  const size = near ? n - f : f;
  const move = ([x, y]: Point): Point => (side ? [map(x), y] : [x, map(y)]);
  const marks = [move(s.marks[0]), move(s.marks[1])] as const;
  return side ? { w: size, h: s.h, marks } : { w: s.w, h: size, marks };
}

export const met = (s: Sheet) => s.marks[0][0] === s.marks[1][0] && s.marks[0][1] === s.marks[1][1];

/** The fewest folds that make the marks meet (breadth first; the sheets are small). */
export function par(s: Sheet): number {
  let level: Sheet[] = [s];
  for (let depth = 0; depth < 16; depth++) {
    if (level.some(met)) return depth;
    const seen = new Set<string>();
    level = level
      .flatMap((x) => EDGES.filter((e) => canFold(x, e)).map((e) => fold(x, e)))
      .filter((x) => {
        const id = JSON.stringify(x);
        return !seen.has(id) && !!seen.add(id);
      });
  }
  return 16;
}

/** A sheet of round `i` with its marks placed so it needs 2 or more folds. */
export function sheet(i: number, random = Math.random): Sheet {
  const { w, h } = SHEETS[i]!;
  const spot = () => [Math.floor(random() * w), Math.floor(random() * h)] as const;
  for (;;) {
    const s: Sheet = { w, h, marks: [spot(), spot()] };
    if (par(s) >= 2) return s;
  }
}
