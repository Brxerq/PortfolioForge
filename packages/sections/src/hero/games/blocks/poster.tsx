/**
 * Poster breaker before Play: the paddle and ball on the left, the colour wall on the right with two blocks broken
 * and the first letter of the name showing through. Theme colours only; Studio's tile colours where the theme has them.
 */
const TONES = [
  ['var(--studio-tile-1, var(--accent))', 'var(--studio-tile-1-fg, var(--accent-fg))'],
  ['var(--studio-tile-2, var(--fg))', 'var(--studio-tile-2-fg, var(--bg))'],
  ['var(--studio-tile-3, var(--fg-muted))', 'var(--studio-tile-3-fg, var(--bg))'],
  ['var(--studio-tile-4, var(--accent))', 'var(--studio-tile-4-fg, var(--accent-fg))'],
  ['var(--studio-tile-5, var(--fg))', 'var(--studio-tile-5-fg, var(--bg))'],
  ['var(--studio-tile-6, var(--fg-muted))', 'var(--studio-tile-6-fg, var(--bg))']
];

const COLS = 6;
const ROWS = 8;
const CELL = 12;
/** The broken blocks: one above the other, toward the right edge, clear of Play in the middle. */
const BROKEN = [
  [4, 3],
  [4, 4]
];
const gone = (c: number, r: number) => BROKEN.some(([bc, br]) => bc === c && br === r);

export default function BlocksPoster({ name = 'H' }: { name?: string }) {
  const letter = [...name.trim()][0]?.toUpperCase() ?? 'H';
  return (
    <div
      className="pf-game-poster"
      aria-hidden="true"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--space-3) var(--space-4)',
        background: 'var(--bg)'
      }}
    >
      <svg viewBox="0 0 60 100" style={{ height: '78%', maxWidth: '28%', overflow: 'visible' }}>
        {/* The paddle: thick, with a face toward the wall and grip marks. */}
        <rect x="6" y="34" width="9" height="32" fill="var(--fg)" />
        <rect x="15" y="34" width="3" height="32" fill="var(--accent)" />
        <rect x="8" y="46" width="5" height="1.5" fill="var(--bg)" />
        <rect x="8" y="50" width="5" height="1.5" fill="var(--bg)" />
        <rect x="8" y="54" width="5" height="1.5" fill="var(--bg)" />
        {/* The ball on its way, with a dashed line from the paddle. */}
        <path d="M19 50 L44 36" stroke="var(--fg-muted)" strokeWidth="1" strokeDasharray="3 3" fill="none" />
        <rect x="42" y="30" width="10" height="10" fill="var(--fg)" />
        <rect x="44" y="32" width="3" height="3" fill="var(--bg)" />
        {/* Balls left. */}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={6 + i * 8} y="86" width="5" height="5" fill="var(--fg)" />
        ))}
      </svg>
      <svg viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`} style={{ height: '86%', maxWidth: '34%' }}>
        <defs>
          <clipPath id="pf-blocks-poster-gap">
            {BROKEN.map(([c, r]) => (
              <rect key={`${c}-${r}`} x={c! * CELL} y={r! * CELL} width={CELL} height={CELL} />
            ))}
          </clipPath>
        </defs>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          if (gone(c, r)) return null;
          const [fill, line] = TONES[(c + r * 2) % TONES.length]!;
          return (
            <g key={i}>
              <rect x={c * CELL} y={r * CELL} width={CELL} height={CELL} fill={fill} />
              <rect x={c * CELL + CELL - 1} y={r * CELL} width="1" height={CELL} fill={line} opacity="0.35" />
            </g>
          );
        })}
        {/* The letter behind the wall, seen only through the broken blocks. */}
        <g clipPath="url(#pf-blocks-poster-gap)">
          <rect x={4 * CELL} y={3 * CELL} width={CELL} height={2 * CELL} fill="var(--bg)" />
          <text
            x={4.5 * CELL}
            y={5 * CELL - 2}
            textAnchor="middle"
            fill="var(--fg)"
            fontSize={2.3 * CELL}
            fontWeight="700"
            textLength={CELL - 3}
            lengthAdjust="spacingAndGlyphs"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {letter}
          </text>
          <rect x={4 * CELL} y={3 * CELL + 3} width={CELL} height="2" fill="var(--accent)" />
        </g>
      </svg>
    </div>
  );
}
