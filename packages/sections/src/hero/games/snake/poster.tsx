import { Dots } from '../runner/poster';
import { BUG_FRAMES } from '../runner/sprites';
import { S_POSE } from './rules';
import { BAND, BEAD, HEAD } from './sprites';

const C = 8;

/**
 * The Byte snake before Play, drawn without loading the game: the snake posed in an S on the left of Play, three
 * bugs on the right, on a dotted board.
 */
export function SnakePoster() {
  const hx = 13;
  const hy = 6;
  const px = C / 5;
  return (
    <svg viewBox="0 0 400 116" preserveAspectRatio="xMidYMid meet">
      <g fill="var(--fg-muted)" opacity="0.3">
        {Array.from({ length: 13 * 49 }, (_, i) => (
          <rect key={i} x={(i % 49) * C + C / 2 + 2} y={Math.floor(i / 49) * C + C / 2 + 6} width="0.8" height="0.8" />
        ))}
      </g>
      {[...S_POSE].reverse().map(([dx, dy], i, all) => {
        const head = i === all.length - 1;
        const map = head ? HEAD : (all.length - 1 - i) % 3 === 2 ? BAND : BEAD;
        const size = head ? 3.5 * px : 2.5 * px;
        return <Dots key={i} map={map} x={(hx + dx + 0.5) * C + 2 - size} y={(hy + dy + 0.5) * C + 6 - size} px={px} />;
      })}
      {[
        [33, 3],
        [38, 9],
        [44, 5]
      ].map(([x, y]) => (
        <Dots key={x} map={BUG_FRAMES[0]!} x={x! * C} y={y! * C + 2} px={C / 7} />
      ))}
    </svg>
  );
}
