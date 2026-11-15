/**
 * Paper plane before Play: the plane climbing on the left with its dashed pencil trail, and ahead on the right a
 * stamp, an ink blot and a paper clip, over faint newspaper lines. Ink lines in the theme's colours only.
 */
const LINES = Array.from({ length: 9 }, (_, i) => 14 + i * 9);

export default function FoldPoster() {
  return (
    <div className="pf-game-poster" aria-hidden="true" style={{ background: 'var(--bg)' }}>
      {/* The printed page: body lines in columns and the double rules at the top and bottom. */}
      <svg
        viewBox="0 0 400 116"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <g fill="var(--fg)" opacity="0.1">
          {[0, 1, 2, 3, 4, 5, 6].map((c) =>
            LINES.map((y, r) => (
              <rect key={`${c}-${r}`} x={c * 58 + 4} y={y} width={(r + c) % 5 === 4 ? 28 : 48} height="1.4" />
            ))
          )}
        </g>
        <g fill="var(--fg)">
          <rect x="0" y="6" width="400" height="1.2" />
          <rect x="0" y="8.6" width="400" height="0.5" />
          <rect x="0" y="104" width="400" height="0.5" />
          <rect x="0" y="106.4" width="400" height="1.2" />
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-4) var(--space-4)'
        }}
      >
        {/* The plane, nose up, and the trail behind it. */}
        <svg viewBox="0 0 90 60" style={{ height: '70%', maxWidth: '34%', overflow: 'visible' }}>
          <path d="M2 52 Q22 50 36 40" stroke="var(--fg-muted)" strokeWidth="1" strokeDasharray="3 3" fill="none" />
          <g
            transform="translate(58 30) rotate(-20) scale(2)"
            strokeLinejoin="round"
            stroke="var(--fg)"
            strokeWidth="0.7"
          >
            <path d="M13 0 L-8 0.5 L-10 5 Z" fill="var(--surface)" />
            <path d="M13 0 L-11 -7 L-8 0.5 Z" fill="var(--surface)" />
            <path d="M11 -0.6 L-9.5 -3.2" strokeWidth="0.35" fill="none" />
          </g>
        </svg>
        <svg viewBox="0 0 120 60" style={{ height: '70%', maxWidth: '42%', overflow: 'visible' }}>
          {/* A rubber stamp in the page's ink. */}
          <g transform="translate(20 18) rotate(-12)" stroke="var(--fg)" fill="none">
            <rect x="-11" y="-11" width="22" height="22" strokeWidth="1.6" fill="var(--bg)" />
            <rect x="-8.5" y="-8.5" width="17" height="17" strokeWidth="0.7" />
            <path
              d="M0 -5.7 L1.4 -1.9 L5.4 -1.8 L2.2 0.6 L3.4 4.6 L0 2.2 L-3.4 4.6 L-2.2 0.6 L-5.4 -1.8 L-1.4 -1.9 Z"
              fill="var(--fg)"
              stroke="none"
            />
          </g>
          {/* An ink blot with drips. */}
          <g fill="var(--fg)">
            <circle cx="62" cy="34" r="10" />
            <rect x="57" y="40" width="2.4" height="9" />
            <circle cx="58.2" cy="49" r="1.9" />
            <rect x="63" y="42" width="2" height="5" />
            <circle cx="64" cy="47" r="1.6" />
            <circle cx="75" cy="27" r="1.2" />
            <circle cx="50" cy="25" r="0.9" />
          </g>
          {/* A paper clip, the one thing to pick up, in the accent ink. */}
          <g
            transform="translate(104 20) rotate(34)"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M2.5 -4.2 L2.5 6.3 A2.5 2.5 0 0 1 -2.5 6.3 L-2.5 -7.7 A2.8 2.8 0 0 1 3.15 -7.7 L3.15 8.4" />
          </g>
        </svg>
      </div>
    </div>
  );
}
