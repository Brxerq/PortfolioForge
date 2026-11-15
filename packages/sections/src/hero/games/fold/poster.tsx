/**
 * Paper plane before Play: the scene of the game. The hatched plane climbs on the left with its dashed pencil trail
 * and its shadow on the page; ahead on the right, a stamp, an ink blot and a paper clip, each with a shadow, over the
 * newspaper page (body lines, column rules, the double rules). On a phone the same scene in a 4:3 box, sprites twice
 * as large. Ink lines in the theme's colours only.
 */
import { useId } from 'react';

type Shape = {
  view: [number, number];
  /** The page's top and bottom rules. */
  top: number;
  bottom: number;
  col: number;
  plane: { x: number; y: number; s: number };
  trail: string;
  /** The size of the hazards and the clip, and where each sits. */
  k: number;
  stamp: [number, number];
  blot: [number, number];
  clip: [number, number];
};

const WIDE_SHAPE: Shape = {
  view: [400, 116],
  top: 8,
  bottom: 106,
  col: 120,
  plane: { x: 80, y: 52, s: 2 },
  trail: 'M10 84 Q34 82 58 66',
  k: 1,
  stamp: [262, 38],
  blot: [316, 64],
  clip: [362, 36]
};

const NARROW_SHAPE: Shape = {
  view: [300, 225],
  top: 10,
  bottom: 214,
  col: 100,
  plane: { x: 66, y: 64, s: 3.4 },
  trail: 'M4 120 Q24 118 34 98',
  k: 1.8,
  stamp: [56, 172],
  blot: [252, 160],
  clip: [262, 58]
};

/** The plane, as the game draws it: keel hatched underneath, the wing plain, a fold along the wing. */
function Plane({ x, y, s, hatch }: { x: number; y: number; s: number; hatch: string }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(-20) scale(${s})`}
      strokeLinejoin="round"
      stroke="var(--fg)"
      strokeWidth={1.4 / s}
    >
      <path d="M13 0 L-8 0.5 L-10 5 Z" fill="var(--surface)" />
      <path d="M13 0 L-8 0.5 L-10 5 Z" fill={`url(#${hatch})`} />
      <path d="M13 0 L-11 -7 L-8 0.5 Z" fill="var(--surface)" />
      <path d="M11 -0.6 L-9.5 -3.2" strokeWidth={0.7 / s} fill="none" />
    </g>
  );
}

function Scene({ s, id, size }: { s: Shape; id: string; size: 'wide' | 'narrow' }) {
  const [vw, vh] = s.view;
  const k = s.k;
  const hatch = `${id}h`;
  const lines = [];
  for (let c = 0; c * 54 < vw; c++)
    for (let r = 0, y = s.top + 6; y < s.bottom - 4; r++, y += 4.6)
      if ((c * 7 + r * 3) % 11 !== 0)
        lines.push(<rect key={`${c}-${r}`} x={c * 54 + 3} y={y} width={(c + r) % 6 === 5 ? 26 : 45} height="1.3" />);
  const rules = [];
  for (let x = s.col * 0.6; x < vw; x += s.col)
    rules.push(<rect key={x} x={x} y={s.top} width="0.7" height={s.bottom - s.top} />);
  const shadow = (x: number, y: number, r: number, o = 0.12) => (
    <ellipse cx={x + 2 * k} cy={y} rx={r} ry={r * 0.22} fill="var(--fg)" opacity={o} />
  );
  const [sx, sy] = s.stamp;
  const [bx, by] = s.blot;
  const [cx, cy] = s.clip;
  return (
    <svg data-size={size} viewBox={`0 0 ${vw} ${vh}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id={hatch} width="1.3" height="1.3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="0.35" height="1.3" fill="var(--fg)" />
        </pattern>
      </defs>
      {/* The page: body text, column rules and a faint headline, the double rules top and bottom. */}
      <g fill="var(--fg)" opacity="0.1">
        {lines}
      </g>
      <g fill="var(--fg)" opacity="0.3">
        {rules}
      </g>
      <g fill="var(--fg)" opacity="0.09">
        <rect x={s.col * 0.6 + 8} y={s.top + 12} width={s.col * 0.75} height="5" />
        <rect x={s.col * 0.6 + 8} y={s.top + 20} width={s.col * 0.5} height="5" />
      </g>
      <g fill="var(--fg)">
        <rect x="0" y={s.top - 3} width={vw} height="1.2" />
        <rect x="0" y={s.top - 0.8} width={vw} height="0.5" />
        <rect x="0" y={s.bottom} width={vw} height="0.5" />
        <rect x="0" y={s.bottom + 1.8} width={vw} height="1.2" />
      </g>
      {/* What is ahead: a stamp and a blot to dodge, a clip to pick up, each with its shadow. */}
      {shadow(sx, sy + 13 * k, 14 * k)}
      <g transform={`translate(${sx} ${sy}) rotate(-12) scale(${k})`} stroke="var(--fg)" fill="none">
        <rect x="-9" y="-9" width="18" height="18" strokeWidth="1.6" fill="var(--bg)" />
        <rect x="-7" y="-7" width="14" height="14" strokeWidth="0.7" />
        <path
          d="M0 -4.7 L1.1 -1.5 L4.5 -1.5 L1.8 0.5 L2.8 3.8 L0 1.8 L-2.8 3.8 L-1.8 0.5 L-4.5 -1.5 L-1.1 -1.5 Z"
          fill="var(--fg)"
          stroke="none"
        />
      </g>
      {shadow(bx, by + 18 * k, 15 * k)}
      <g transform={`translate(${bx} ${by}) scale(${k})`} fill="var(--fg)">
        <circle r="10" />
        <rect x="-5.6" y="5" width="2.4" height="8" />
        <circle cx="-4.4" cy="13" r="1.9" />
        <rect x="1" y="6" width="2" height="5" />
        <circle cx="2" cy="11" r="1.6" />
        <circle cx="9" cy="-10" r="1.2" />
        <circle cx="-11" cy="-8" r="0.9" />
        <ellipse cx="-3.5" cy="-3.5" rx="1.8" ry="1" transform="rotate(-34 -3.5 -3.5)" fill="var(--bg)" opacity="0.5" />
      </g>
      {shadow(cx, cy + 12 * k, 9 * k)}
      <g
        transform={`translate(${cx} ${cy}) rotate(34) scale(${k})`}
        stroke="var(--accent)"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M2.5 -4.2 L2.5 6.3 A2.5 2.5 0 0 1 -2.5 6.3 L-2.5 -7.7 A2.8 2.8 0 0 1 3.15 -7.7 L3.15 8.4" />
      </g>
      {/* The plane: its trail, its shadow on the page and the plane itself. */}
      <path d={s.trail} stroke="var(--fg-muted)" strokeWidth="1" strokeDasharray="3 3" fill="none" />
      <ellipse
        cx={s.plane.x - 4}
        cy={s.bottom - 3}
        rx={12 * s.plane.s}
        ry={2.2 * s.plane.s}
        fill="var(--fg)"
        opacity="0.1"
      />
      <Plane x={s.plane.x} y={s.plane.y} s={s.plane.s} hatch={hatch} />
    </svg>
  );
}

/** The Paper plane before Play, drawn without loading the game: for the wide strip and a phone (games.css swaps them). */
export function FoldPoster() {
  const id = `pf-fold-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <>
      <Scene s={WIDE_SHAPE} id={`${id}w`} size="wide" />
      <Scene s={NARROW_SHAPE} id={`${id}n`} size="narrow" />
    </>
  );
}
