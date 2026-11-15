import type { View } from '../canvas';
import type { PixelMap } from '../pixels';
import { THINGS } from './config';
import { clouds, deck, layout, moon, poles, stars, towers, waiting, type Rect } from './scene';
import { BUG_FRAMES, BYTE_FRAMES, DRONE_FRAMES, IDLE_FRAMES } from './sprites';

/** The page's colours for the sprite letters (see sprites.ts), as CSS variables: the poster follows the theme. */
const COLOURS: Record<string, string> = {
  f: 'var(--fg)',
  m: 'var(--fg-muted)',
  a: 'var(--accent)',
  e: 'var(--bg)',
  d: 'var(--danger)'
};

const n = (v: number) => Math.round(v * 100) / 100;

/** Rectangles as one SVG path. */
export const rectPath = (rects: Rect[]) =>
  rects.map(([x, y, w, h]) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`).join('');

/** A pixel map as round dots, `px` units each, its top left at (x, y): one path per colour. */
export function Dots({ map, x, y, px }: { map: PixelMap; x: number; y: number; px: number }) {
  const r = px * 0.45;
  const paths: Record<string, string> = {};
  map.forEach((row, ry) =>
    [...row].forEach((ch, cx) => {
      if (!COLOURS[ch]) return;
      const left = x + (cx + 0.5) * px - r;
      const mid = y + (ry + 0.5) * px;
      paths[ch] =
        (paths[ch] ?? '') +
        `M${n(left)} ${n(mid)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;
    })
  );
  return (
    <g>
      {Object.entries(paths).map(([ch, d]) => (
        <path key={ch} d={d} fill={COLOURS[ch]} />
      ))}
    </g>
  );
}

const PX = 1.5;
const FRAMES = { bug: BUG_FRAMES, drone: DRONE_FRAMES, byte: BYTE_FRAMES };

/** The game's still frame for a field of this size: the same scene, Dot waiting, a byte, a bug and a drone ahead. */
function Scene({ view, ...rest }: { view: View; 'data-size': string }) {
  const { w, h, top } = view;
  const { k, floor, dotX } = layout(view);
  const m = moon(w, floor, k);
  const t = towers(w, floor, k, 0);
  const p = poles(w, floor, k, 0);
  const dk = deck(w, floor, k, 0);
  const dot = IDLE_FRAMES[0]!;
  const dotTop = -dot.length * PX;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax meet" {...rest}>
      <path d={rectPath(stars(w, top, floor))} fill="var(--fg-muted)" opacity="0.4" />
      <circle cx={n(m.x)} cy={n(m.y)} r={n(m.r)} fill="var(--fg)" opacity="0.15" />
      <path d={rectPath(m.dots)} fill="var(--fg)" opacity="0.65" />
      <path d={rectPath(clouds(w, floor, k, 0))} fill="var(--fg-muted)" opacity="0.26" />
      <path d={rectPath(t.bodies)} fill="var(--border)" opacity="0.5" />
      <path d={rectPath(t.roofs)} fill="var(--border)" opacity="0.65" />
      <path d={rectPath(t.windows)} fill="var(--fg-muted)" opacity="0.4" />
      <path d={rectPath(t.lit)} fill="var(--accent)" opacity="0.85" />
      <path
        d={p.list
          .map(
            ({ x, nx }) =>
              `M${n(x)} ${n(floor)}V${n(p.top)}M${n(x - 5 * k)} ${n(p.top + 3 * k)}h${n(10 * k)}` +
              `M${n(x + 4 * k)} ${n(p.top + 3 * k)}Q${n((x + nx) / 2)} ${n(p.top + 14 * k)} ${n(nx - 4 * k)} ${n(p.top + 3 * k)}`
          )
          .join('')}
        fill="none"
        stroke="var(--fg-muted)"
        strokeWidth="1"
        opacity="0.55"
      />
      <path
        d={rectPath(p.list.map(({ x }) => [x - k, p.top - 2 * k, 2 * k, 2 * k]))}
        fill="var(--accent)"
        opacity="0.7"
      />
      <rect x="0" y={n(floor)} width={w} height={n(1.2 * k)} fill="var(--fg)" />
      <path d={rectPath(dk.ticks)} fill="var(--fg-muted)" opacity="0.8" />
      <path d={rectPath(dk.dots)} fill="var(--fg-muted)" opacity="0.4" />
      <g transform={`translate(${n(dotX)} ${n(floor)}) scale(${n(k)})`}>
        {waiting((w - dotX) / k, w < 400).map((th) => {
          const map = FRAMES[th.kind][0]!;
          const mw = map[0]!.length * PX;
          const shadow = Math.max(4, THINGS[th.kind].w * (1 - th.y / 60));
          return (
            <g key={th.kind}>
              <ellipse
                cx={n(th.x)}
                cy="0.5"
                rx={n(shadow / 2)}
                ry={n(Math.max(1, shadow / 8))}
                fill="var(--fg)"
                opacity="0.16"
              />
              <Dots map={map} x={th.x - mw / 2} y={-th.y - map.length * PX} px={PX} />
            </g>
          );
        })}
        <ellipse cx="0" cy="0.5" rx="9" ry="2.25" fill="var(--fg)" opacity="0.22" />
        {/* The scarf's tail, trailing behind. */}
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <circle
            key={i}
            cx={n(-dot[0]!.length * PX * 0.5 + 2 * PX - i * PX * 1.1)}
            cy={n(dotTop + 8.5 * PX + i * 0.6)}
            r={n(PX * (0.5 - i * 0.03))}
            fill="var(--accent)"
          />
        ))}
        <Dots map={dot} x={(-dot[0]!.length * PX) / 2} y={dotTop} px={PX} />
      </g>
    </svg>
  );
}

/** The Pixel runner before Play, drawn without loading the game: its still frame, for the wide strip and a phone. */
export function RunnerPoster() {
  return (
    <>
      <Scene view={{ w: 400, h: 116, top: 23 }} data-size="wide" />
      <Scene view={{ w: 300, h: 225, top: 40 }} data-size="narrow" />
    </>
  );
}
