'use client';
import { useEffect, useState } from 'react';
import type { GameStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import type { GameProps } from './registry';

/** Eight 5 by 5 pixel pictures, drawn in this repo. One string per row; "x" is a lit pixel. */
export const GLYPHS: Record<string, string[]> = {
  heart: ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'],
  star: ['..x..', '.xxx.', 'xxxxx', '.x.x.', 'x...x'],
  key: ['xx...', 'xxxxx', 'xx.x.', '.....', '.....'],
  moon: ['.xxx.', 'xx...', 'x....', 'xx...', '.xxx.'],
  gem: ['.xxx.', 'xxxxx', '.xxx.', '..x..', '.....'],
  leaf: ['...xx', '..xxx', '.xxx.', 'xxx..', 'x....'],
  bolt: ['..xx.', '.xx..', 'xxxx.', '..xx.', '.xx..'],
  cup: ['x...x', 'x...x', '.xxx.', '..x..', '.xxx.']
};
const NAMES = Object.keys(GLYPHS);

function Glyph({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 5 5" className="pf-game-glyph" aria-hidden="true" shapeRendering="crispEdges">
      {GLYPHS[name]!.flatMap((row, y) =>
        [...row].map((c, x) => (c === 'x' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null))
      )}
    </svg>
  );
}

const shuffle = <T,>(list: T[]) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

/** Sixteen face-down tiles, eight pairs. Turn two; a pair stays up. The score is the number of moves. */
export default function Pairs({ running, onScore, onOver, label, name, t }: GameProps) {
  const initial = [...name.trim()][0] ?? '';
  const [tiles] = useState(() => shuffle([...NAMES, ...NAMES]));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<Set<string>>(() => new Set());
  const [moves, setMoves] = useState(0);

  // Two open tiles that do not match turn back after a short look.
  useEffect(() => {
    if (open.length !== 2) return;
    const t = setTimeout(() => setOpen([]), 800);
    return () => clearTimeout(t);
  }, [open]);

  const turn = (i: number) => {
    if (!running || open.includes(i) || found.has(tiles[i]!)) return;
    // A third tile during the look turns the two back at once: no wait before the next move.
    if (open.length !== 1) return setOpen([i]);
    setMoves(moves + 1);
    onScore(moves + 1);
    if (tiles[open[0]!] !== tiles[i]) return setOpen([open[0]!, i]);
    const next = new Set(found).add(tiles[i]!);
    setFound(next);
    setOpen([]);
    if (next.size === NAMES.length) onOver(fill(t.allPairs, { n: moves + 1 }));
  };

  return (
    <div className="pf-game-play">
      <div className="pf-game-grid" role="group" aria-label={label} data-paused={running ? undefined : ''}>
        {tiles.map((name, i) => {
          const up = open.includes(i) || found.has(name);
          return (
            <button
              key={i}
              type="button"
              className="pf-game-tile"
              data-up={up ? '' : undefined}
              disabled={!running}
              aria-label={`${fill(t.tile, { n: i + 1, what: up ? t.glyphs[name as keyof GameStrings['glyphs']] : t.hidden })}${found.has(name) ? t.found : ''}`}
              onClick={() => turn(i)}
            >
              {up ? (
                <Glyph name={name} />
              ) : (
                // The back of a tile carries the person's first letter.
                <span className="pf-game-back" aria-hidden="true">
                  {initial}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
