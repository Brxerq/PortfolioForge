'use client';
import { useState } from 'react';
import { fill } from '../../../fill';
import type { GameProps } from '../registry';
import { PosterTile } from './poster';
import { pick, start } from './rules';

/** An untimed poster puzzle: select any two pieces to swap them. Numbers show their intended order. */
export default function PosterPuzzle({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const [game, setGame] = useState(start);
  const choose = (at: number) => {
    if (!running || game.over) return;
    const next = { ...game, tiles: [...game.tiles] };
    pick(next, at);
    setGame(next);
    if (next.moves !== game.moves) onScore(next.moves);
    if (next.over) onOver(fill(t.games.blocks.done, { name, n: next.moves }));
  };
  return (
    <div className="pf-game-play">
      <div
        className="pf-game-grid pf-game-puzzle"
        role="group"
        aria-label={label}
        aria-describedby={helpId}
        data-paused={running ? undefined : ''}
        data-over={game.over ? '' : undefined}
      >
        {game.tiles.map((tile, i) => (
          <button
            key={i}
            type="button"
            className="pf-game-tile pf-poster-tile"
            disabled={!running || game.over}
            aria-pressed={game.selected === i}
            aria-label={fill(t.tile, { n: i + 1, what: String(tile + 1) })}
            onClick={() => choose(i)}
          >
            <PosterTile tile={tile} />
            <span className="pf-poster-number" aria-hidden="true">
              {tile + 1}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
