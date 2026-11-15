import type { View } from '../canvas';
import { Dots } from '../runner/poster';
import { BUG_FRAMES } from '../runner/sprites';
import { bodyPath, COIL, grid } from './scene';

function Scene({ view, size }: { view: View; size: string }) {
  const g = grid(view);
  const c = g.cell;
  const hx = Math.floor(g.cols * 0.32);
  const hy = Math.max(1, Math.floor(g.rows * 0.35));
  const cells = COIL.map(([x, y]) => ({ x: hx + x, y: hy + y }));
  const bug = BUG_FRAMES[0]!;
  return (
    <svg data-size={size} viewBox={`0 0 ${view.w} ${view.h}`}>
      <g transform={`translate(${g.x} ${g.y})`}>
        {Array.from({ length: g.rows }, (_, y) =>
          Array.from({ length: g.cols }, (_, x) => (
            <circle
              key={`${x}-${y}`}
              cx={(x + 0.5) * c}
              cy={(y + 0.5) * c}
              r={c * 0.045}
              fill="var(--fg-muted)"
              opacity=".13"
            />
          ))
        )}
        <path
          d={bodyPath(cells, c)}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={c * 0.76}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={bodyPath(cells, c)}
          fill="none"
          stroke="var(--accent-fg)"
          strokeWidth={c * 0.16}
          opacity=".22"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x={(hx + 0.08) * c}
          y={(hy + 0.07) * c}
          width={c * 0.95}
          height={c * 0.86}
          rx={c * 0.28}
          fill="var(--accent)"
        />
        {[-1, 1].map((side) => (
          <circle
            key={side}
            cx={(hx + 0.68) * c}
            cy={(hy + 0.5 + side * 0.22) * c}
            r={c * 0.12}
            fill="var(--accent-fg)"
          />
        ))}
        {[g.cols * 0.6, g.cols * 0.86].map((x, i) => (
          <Dots key={i} map={bug} x={x * c} y={(i ? g.rows * 0.65 : g.rows * 0.3) * c} px={c / 9} />
        ))}
      </g>
    </svg>
  );
}
export function SnakePoster() {
  return (
    <>
      <Scene view={{ w: 400, h: 116, top: 23 }} size="wide" />
      <Scene view={{ w: 300, h: 225, top: 40 }} size="narrow" />
    </>
  );
}
