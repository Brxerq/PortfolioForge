import { PUZZLE } from './config';

export type Puzzle = { tiles: number[]; selected: number | null; moves: number; over: boolean };
export const solved = (tiles: readonly number[]) => tiles.every((tile, i) => tile === i);

/** Three disjoint swaps: a short, solvable puzzle with six displaced pieces, never already complete. */
export function start(rnd = Math.random): Puzzle {
  const tiles = Array.from({ length: PUZZLE.tiles }, (_, i) => i);
  const positions = [...tiles];
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [positions[i], positions[j]] = [positions[j]!, positions[i]!];
  }
  for (let i = 0; i < 6; i += 2) {
    const a = positions[i]!,
      b = positions[i + 1]!;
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
