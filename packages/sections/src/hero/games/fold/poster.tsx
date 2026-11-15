import { PLANE } from './config';

function Scene({ narrow }: { narrow: boolean }) {
  const w = narrow ? 300 : 400,
    h = narrow ? 225 : 116,
    k = narrow ? 1.6 : 1;
  const x = narrow ? 220 : 300,
    gap = narrow ? 96 : 56,
    mid = narrow ? 124 : 61;
  const gate = (y: number, height: number) => (
    <g>
      <rect x={x + 3} y={y + 3} width={28 * k} height={height} fill="var(--fg)" opacity=".15" />
      <rect x={x} y={y} width={28 * k} height={height} fill="var(--surface)" stroke="var(--fg)" strokeWidth="1" />
      {Array.from({ length: Math.max(0, Math.floor((height - 10) / 6)) }, (_, i) => (
        <rect key={i} x={x + 4 * k} y={y + 5 + i * 6} width={19 * k} height="1" fill="var(--fg-muted)" opacity=".6" />
      ))}
    </g>
  );
  return (
    <svg data-size={narrow ? 'narrow' : 'wide'} viewBox={`0 0 ${w} ${h}`}>
      {Array.from({ length: Math.floor(h / 8) }, (_, i) => (
        <path key={i} d={`M0 ${i * 8 + 4}H${w}`} stroke="var(--fg-muted)" opacity=".08" />
      ))}
      {gate(12, mid - gap / 2 - 12)}
      {gate(mid + gap / 2, h - mid - gap / 2 - 8)}
      <path
        d={`M10 ${mid + 24}Q36 ${mid + 30} 65 ${mid + 4}`}
        stroke="var(--fg-muted)"
        strokeDasharray="3 3"
        fill="none"
      />
      <g
        transform={`translate(${narrow ? 66 : 82} ${mid}) rotate(-15) scale(${k * PLANE.size})`}
        fill="var(--surface)"
        stroke="var(--fg)"
        strokeWidth=".8"
        strokeLinejoin="round"
      >
        <path d="M13 0 -8 .5 -10 5Z" />
        <path d="M13 0 -11 -7 -8 .5Z" />
        <path d="M11 -.6 -9 -3" fill="none" />
      </g>
      <g transform={`translate(${x + 14 * k} ${mid})`} fill="none" stroke="var(--accent)" strokeWidth="1.6">
        <path d="M2 -5V5a3 3 0 0 1-6 0V-7a4 4 0 0 1 8 0V7" />
      </g>
    </svg>
  );
}
export function FoldPoster() {
  return (
    <>
      <Scene narrow={false} />
      <Scene narrow />
    </>
  );
}
