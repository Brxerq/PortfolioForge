import { GLYPHS } from '../../packages/sections/src/hero/games/pairs';
import { seeded } from './themed';

/** The pause between two turns, and the look at two tiles that do not match (pairs.tsx turns them back after 800 ms). */
const TURN = 0.5;
const LOOK = 0.8;

/**
 * Pairs played by a bot with a perfect memory: it turns a tile it has not seen, then its partner when it has seen
 * it, else another new tile. A sample is the tiles face up (one bit a tile) and the moves so far.
 */
export function pairs(fps: number) {
  fps = Math.min(fps, 10);
  const names = Object.keys(GLYPHS);
  // The game's own shuffle (pairs.tsx), seeded so the clip is the same every run.
  const rnd = seeded(5);
  const tiles = [...names, ...names];
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
  }
  const seen = new Map<string, number[]>();
  const found = new Set<string>();
  const order = Array.from({ length: tiles.length }, (_, i) => i).sort(() => rnd() - 0.5);
  const unseen = () => order.find((i) => !found.has(tiles[i]!) && !seen.get(tiles[i]!)?.includes(i))!;
  // The turns as [time, tile]; a mismatch closes LOOK after its second tile.
  const events: { at: number; up: number[] }[] = [{ at: 0, up: [] }];
  let at = 0.4;
  let moves = 0;
  const score: [number, number][] = [[0, 0]];
  while (at < 7.5 && found.size < names.length) {
    // A pair it knows both tiles of, else a new tile.
    const known = [...seen].find(([n, list]) => !found.has(n) && list.length === 2)?.[1];
    const a = known ? known[0]! : unseen();
    seen.set(tiles[a]!, [...new Set([...(seen.get(tiles[a]!) ?? []), a])]);
    const shown = [...found].flatMap((n) => seen.get(n)!);
    events.push({ at, up: [...shown, a] });
    at += TURN;
    const partner = seen.get(tiles[a]!)!.find((i) => i !== a);
    const b = partner ?? unseen();
    seen.set(tiles[b]!, [...new Set([...(seen.get(tiles[b]!) ?? []), b])]);
    moves++;
    score.push([at, moves]);
    if (tiles[a] === tiles[b]) {
      found.add(tiles[a]!);
      events.push({ at, up: [...shown, a, b] });
      at += TURN;
    } else {
      events.push({ at, up: [...shown, a, b] });
      events.push({ at: at + LOOK, up: shown });
      at += LOOK + TURN;
    }
  }
  const length = Math.ceil(at * fps);
  const track: number[] = [];
  const moved: number[] = [];
  for (let i = 0; i < length; i++) {
    const t = i / fps;
    const now = events.filter((e) => e.at <= t).pop()!;
    track.push(now.up.reduce((bits, n) => bits | (1 << n), 0));
    moved.push(score.filter(([s]) => s <= t).pop()![1]);
  }
  return { fps, glyphs: GLYPHS, tiles, track, score: moved };
}
