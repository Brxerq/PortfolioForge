import type { View } from '../canvas';
import { Dots, rectPath } from '../runner/poster';
import type { Rect } from '../runner/scene';
import { BUG_FRAMES } from '../runner/sprites';
import { COIL, decor, grid, LEVELS } from './scene';
import { BAND, BEAD, HEAD } from './sprites';

type Place = { head: [number, number]; bugs: [number, number][] };

/** The game's board for a field of this size, with the snake coiled 12 long and a bug two cells ahead of its head. */
function Board({ view, place, ...rest }: { view: View; place: Place; 'data-size': string }) {
  const g = grid(view);
  const c = g.cell;
  const shade: Rect[] = [];
  const dots: Rect[] = [];
  for (let y = 0; y < g.rows; y++)
    for (let x = 0; x < g.cols; x++) {
      if ((x + y) % 2 === 1) shade.push([x * c, y * c, c, c]);
      dots.push([(x + 0.5) * c - 0.4, (y + 0.5) * c - 0.4, 0.8, 0.8]);
    }
  const { lines, chips } = decor(g.cols, g.rows);
  const px = c / 5;
  const [hx, hy] = place.head;
  const bp = c / 7;
  const bug = BUG_FRAMES[0]!;
  return (
    <svg viewBox={`0 0 ${view.w} ${view.h}`} preserveAspectRatio="xMidYMid meet" {...rest}>
      <g transform={`translate(${g.x} ${g.y})`}>
        <rect x="0" y="-8" width={g.cols * c} height="8" fill="var(--border)" opacity="0.35" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={5 + i * 5} cy="-4" r="1.5" fill="var(--fg-muted)" opacity="0.6" />
        ))}
        <path d={rectPath(shade)} fill="var(--fg-muted)" opacity="0.07" />
        <path d={rectPath(dots)} fill="var(--fg-muted)" opacity="0.25" />
        {LEVELS.map((level, l) => (
          <g key={level} opacity={level} fill="var(--fg)">
            <path
              d={rectPath(
                lines
                  .filter((line) => line[3] === l)
                  .map(([x, y, len]) => [x * c + c * 0.15, (y + 0.42) * c, len * c - c * 0.3, c * 0.16])
              )}
            />
            {chips
              .filter((chip) => chip[2] === l)
              .map(([x, y]) => (
                <rect
                  key={`${x},${y}`}
                  x={(x + 0.25) * c}
                  y={(y + 0.25) * c}
                  width={c * 0.5}
                  height={c * 0.5}
                  fill="none"
                  stroke="var(--fg)"
                  strokeWidth={Math.max(0.8, c * 0.08)}
                />
              ))}
          </g>
        ))}
        <rect x="0" y="0" width={g.cols * c} height={g.rows * c} fill="none" stroke="var(--border)" opacity="0.7" />
        {place.bugs.map(([x, y]) => (
          <Dots
            key={`${x},${y}`}
            map={bug}
            x={(x + 0.5) * c - (bug[0]!.length * bp) / 2}
            y={(y + 0.5) * c - (bug.length * bp) / 2}
            px={bp}
          />
        ))}
        {[...COIL].reverse().map(([dx, dy], i) => {
          const at = COIL.length - 1 - i;
          if (at === 0) return null;
          return (
            <Dots
              key={at}
              map={at % 2 === 1 ? BAND : BEAD}
              x={(hx + dx + 0.5) * c - 2.5 * px}
              y={(hy + dy + 0.5) * c - 2.5 * px}
              px={px}
            />
          );
        })}
        <path
          d={`M${(hx + 0.5) * c + 4 * px} ${(hy + 0.5) * c - px * 0.25}h${px * 2.4}v${px * 0.5}h${-px * 2.4}z`}
          fill="var(--danger)"
        />
        <Dots map={HEAD} x={(hx + 0.5) * c - 4 * px} y={(hy + 0.5) * c - 4.5 * px} px={px} />
      </g>
    </svg>
  );
}

/** The Byte snake before Play, drawn without loading the game: its board, for the wide strip and a phone. */
export function SnakePoster() {
  return (
    <>
      <Board
        view={{ w: 400, h: 116, top: 23 }}
        place={{
          head: [11, 3],
          bugs: [
            [13, 3],
            [25, 1],
            [30, 6]
          ]
        }}
        data-size="wide"
      />
      <Board
        view={{ w: 300, h: 225, top: 40 }}
        place={{
          head: [8, 1],
          bugs: [
            [10, 1],
            [15, 3],
            [2, 9]
          ]
        }}
        data-size="narrow"
      />
    </>
  );
}
