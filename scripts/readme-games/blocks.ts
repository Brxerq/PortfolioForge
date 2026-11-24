import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Art } from '../../packages/sections/src/hero/games/blocks/poster';
import { pick, start } from '../../packages/sections/src/hero/games/blocks/rules';
import { seeded } from './themed';

/** The time a bot takes to pick a piece, and the look at the finished poster. */
const PICK = 0.45;
const DONE = 1.6;

/**
 * The poster puzzle solved by a bot: it picks the first piece out of place, then the place it belongs, until the
 * poster is whole. A sample is the piece at each place, the picked place (-1 for none) and the moves so far.
 */
export function blocks(fps: number) {
  fps = Math.min(fps, 10);
  const g = start(seeded(3));
  const states: { at: number; tiles: number[]; selected: number; moves: number }[] = [];
  const save = (at: number) => states.push({ at, tiles: [...g.tiles], selected: g.selected ?? -1, moves: g.moves });
  let at = 0;
  save(at);
  at += 0.6;
  while (!g.over) {
    const wrong = g.tiles.findIndex((tile, i) => tile !== i);
    pick(g, wrong);
    save(at);
    at += PICK;
    // The place where the picked piece belongs.
    pick(g, g.tiles[wrong]!);
    save(at);
    at += PICK;
  }
  at += DONE;
  const track: number[][] = [];
  for (let i = 0; i < Math.ceil(at * fps); i++) {
    const s = states.filter((x) => x.at <= i / fps).pop()!;
    track.push([...s.tiles, s.selected, s.moves]);
  }
  // The print as the game draws it; its colours are the game's CSS variables, which the card swaps for its own.
  return { fps, art: renderToStaticMarkup(createElement(Art)), track };
}
