import { PUZZLE } from './config';

export type Puzzle = { tiles: number[]; selected: number | null; moves: number; over: boolean };
export const solved = (tiles: readonly number[]) => tiles.every((tile, i) => tile === i);

/** Swaps a solver needs at least: tiles minus cycles. */
export function leastSwaps(tiles: readonly number[]) {
  const seen = new Set<number>();
  let cycles = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (seen.has(i)) continue;
    cycles++;
    for (let j = i; !seen.has(j); j = tiles[j]!) seen.add(j);
  }
  return tiles.length - cycles;
}

/** One loop of 6 to 8 misplaced pieces: a solvable puzzle that takes 5 to 7 swaps, never already complete. */
export function start(rnd = Math.random): Puzzle {
  const tiles = Array.from({ length: PUZZLE.tiles }, (_, i) => i);
  const positions = [...tiles];
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [positions[i], positions[j]] = [positions[j]!, positions[i]!];
  }
  const swaps = 5 + Math.min(2, Math.floor(rnd() * 3));
  for (let i = 1; i <= swaps; i++) {
    const a = positions[0]!,
      b = positions[i]!;
    [tiles[a], tiles[b]] = [tiles[b]!, tiles[a]!];
  }
  return { tiles, selected: null, moves: 0, over: false };
}

export function pick(g: Puzzle, at: number) {
  if (g.over || !Number.isInteger(at) || at < 0 || at >= g.tiles.length) return;
  if (g.selected === null) {
    g.selected = at;
    return;
  }
  if (g.selected === at) {
    g.selected = null;
    return;
  }
  const first = g.selected;
  [g.tiles[first], g.tiles[at]] = [g.tiles[at]!, g.tiles[first]!];
  g.selected = null;
  g.moves++;
  g.over = solved(g.tiles);
}
