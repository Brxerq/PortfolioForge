import type { PixelMap } from '../pixels';
import { THINGS } from './config';
import { BUG_FRAMES, BYTE_FRAMES, DRONE_FRAMES, IDLE_FRAMES } from './sprites';

/** The page's colours for the sprite letters (see sprites.ts), as CSS variables: the poster follows the theme. */
const COLOURS: Record<string, string> = {
  f: 'var(--fg)',
  m: 'var(--fg-muted)',
  a: 'var(--accent)',
  e: 'var(--bg)',
  d: 'var(--danger)'
};

/** A pixel map as round SVG dots, `px` units each, its top left at (x, y). */
export function Dots({ map, x, y, px }: { map: PixelMap; x: number; y: number; px: number }) {
  return (
    <g>
      {map.flatMap((row, r) =>
        [...row].map((ch, c) =>
          COLOURS[ch] ? (
            <circle
              key={`${r}-${c}`}
              cx={x + (c + 0.5) * px}
              cy={y + (r + 0.5) * px}
              r={px * 0.45}
              fill={COLOURS[ch]}
            />
          ) : null
        )
      )}
    </g>
  );
}

const FLOOR = 103;
const PX = 1.5;
const top = (map: PixelMap, bottom: number) => FLOOR - bottom - map.length * PX;

/**
 * The Pixel runner before Play, drawn without loading the game: Dot waits on the left of Play, a byte, a bug and a
 * drone wait on the right, under a moon and over a dotted floor.
 */
export function RunnerPoster() {
  const dot = IDLE_FRAMES[0]!;
  return (
    <svg viewBox="0 0 400 116" preserveAspectRatio="xMidYMax meet">
      <g fill="var(--border)" opacity="0.5">
        {[
          [8, 40, 22],
          [36, 28, 16],
          [96, 46, 20],
          [252, 34, 18],
          [282, 52, 22],
          [356, 30, 26]
        ].map(([x, h, w]) => (
          <rect key={x} x={x} y={FLOOR - h!} width={w} height={h} />
        ))}
      </g>
      <circle cx="330" cy="30" r="10" fill="var(--fg)" opacity="0.2" />
      <rect x="0" y={FLOOR} width="400" height="1.2" fill="var(--fg)" />
      <g fill="var(--fg-muted)" opacity="0.7">
        {Array.from({ length: 17 }, (_, i) => (
          <rect key={i} x={i * 24 + 4} y={FLOOR + 2.5} width="6" height="1" />
        ))}
      </g>
      <ellipse cx="50.5" cy={FLOOR + 0.5} rx="9" ry="2" fill="var(--fg)" opacity="0.2" />
      {/* The scarf's tail, trailing behind. */}
      {[1, 2, 3, 4, 5].map((i) => (
        <circle
          key={i}
          cx={40 + 2 * PX - i * PX * 1.1}
          cy={top(dot, 0) + 8.5 * PX + i * 0.6}
          r={PX * (0.5 - i * 0.03)}
          fill="var(--accent)"
        />
      ))}
      <Dots map={dot} x={40} y={top(dot, 0)} px={PX} />
      <Dots map={BYTE_FRAMES[0]!} x={268} y={top(BYTE_FRAMES[0]!, 34)} px={PX} />
      <Dots map={BUG_FRAMES[0]!} x={300} y={top(BUG_FRAMES[0]!, 0)} px={PX} />
      <Dots map={DRONE_FRAMES[0]!} x={340} y={top(DRONE_FRAMES[0]!, THINGS.drone.y)} px={PX} />
    </svg>
  );
}
