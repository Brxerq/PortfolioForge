import { TONES } from './config';

/** One geometric print across all nine pieces: each crop has a distinct place in the finished picture. */
export function Art() {
  const [a, b, c, d, e, f] = TONES.map((t) => t[0]);
  return (
    <g>
      <rect width="300" height="300" fill={a} />
      <rect x="150" width="150" height="300" fill={b} />
      <circle cx="150" cy="150" r="124" fill={c} />
      <circle cx="150" cy="150" r="82" fill={d} />
      <path d="M0 300V216L216 0H300Z" fill={e} opacity=".75" />
      <path d="M0 270 270 0M30 300 300 30" stroke={f} strokeWidth="14" opacity=".5" />
      <circle cx="65" cy="65" r="26" fill="var(--accent-fg)" />
      <path d="M222 238H276M222 260H276M222 282H276" stroke="var(--accent-fg)" strokeWidth="8" />
      <path d="M100 0V300M200 0V300M0 100H300M0 200H300" stroke="var(--bg)" strokeWidth="2" />
    </g>
  );
}

export function PosterTile({ tile }: { tile: number }) {
  return (
    <svg
      viewBox={`${(tile % 3) * 100} ${Math.floor(tile / 3) * 100} 100 100`}
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <Art />
    </svg>
  );
}

function Scene({ narrow }: { narrow: boolean }) {
  const cell = narrow ? 50 : 28,
    ox = narrow ? 75 : 292,
    oy = narrow ? 44 : 24;
  const tiles = [0, 4, 2, 3, 1, 8, 6, 7, 5];
  return (
    <svg data-size={narrow ? 'narrow' : 'wide'} viewBox={narrow ? '0 0 300 225' : '0 0 400 116'}>
      {!narrow && (
        <g transform="translate(12 24) scale(.27)">
          <Art />
        </g>
      )}
      {tiles.map((tile, i) => (
        <svg
          key={i}
          x={ox + (i % 3) * cell}
          y={oy + Math.floor(i / 3) * cell}
          width={cell - 2}
          height={cell - 2}
          viewBox={`${(tile % 3) * 100} ${Math.floor(tile / 3) * 100} 100 100`}
        >
          <Art />
        </svg>
      ))}
    </svg>
  );
}
export function BlocksPoster() {
  return (
    <>
      <Scene narrow={false} />
      <Scene narrow />
    </>
  );
}
