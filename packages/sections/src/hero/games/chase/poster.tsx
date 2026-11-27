import type { View } from '../canvas';
import { start } from './rules';
import { ERASER, grid, STAMP, wallBars } from './scene';

/** A seeded random number, so the poster is the same maze on the server and in the browser. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

function Scene({ view, size }: { view: View; size: string }) {
  const g = grid(view);
  const s = g.cell;
  const c = start(g.cols, g.rows, seeded(11));
  const me = c.stamp.start;
  const box = (x: number, y: number, w: number, h: number) => ({
    x: (x + 0.5) * s - (w * s) / 2,
    y: (y + 0.5) * s - (h * s) / 2,
    width: w * s,
    height: h * s
  });
  return (
    <svg data-size={size} viewBox={`0 0 ${view.w} ${view.h}`}>
      <g transform={`translate(${g.x} ${g.y})`}>
        <path
          d={wallBars(c.walls)
            .map(([x, y, w, h]) => `M${x * s} ${y * s}h${w * s}v${h * s}h${-w * s}z`)
            .join('')}
          fill="var(--fg)"
        />
        {c.food.flatMap((row, y) =>
          row.map((food, x) =>
            food === 1 ? (
              <rect key={`${x}-${y}`} {...box(x, y, 0.16, 0.16)} fill="var(--fg-muted)" />
            ) : food === 2 ? (
              <circle key={`${x}-${y}`} cx={(x + 0.5) * s} cy={(y + 0.5) * s} r={s * 0.3} fill="var(--accent)" />
            ) : null
          )
        )}
        {c.erasers.map((e, i) => (
          <g key={i}>
            <rect {...box(e.home.x, e.home.y, ERASER.w, ERASER.h)} rx={ERASER.round * s} fill="var(--danger)" />
            <rect {...box(e.home.x, e.home.y, ERASER.w, ERASER.band)} fill="var(--bg)" />
          </g>
        ))}
        <rect {...box(me.x, me.y, STAMP.size, STAMP.size)} rx={STAMP.round * s} fill="var(--accent)" />
        {[-1, 1].map((side) => (
          <circle
            key={side}
            cx={(me.x + 0.5 + STAMP.look) * s}
            cy={(me.y + 0.5 + side * 0.18) * s}
            r={STAMP.eye * s}
            fill="var(--accent-fg)"
          />
        ))}
      </g>
    </svg>
  );
}

export function ChasePoster() {
  return (
    <>
      <Scene view={{ w: 400, h: 116, top: 23 }} size="wide" />
      <Scene view={{ w: 300, h: 225, top: 40 }} size="narrow" />
    </>
  );
}
