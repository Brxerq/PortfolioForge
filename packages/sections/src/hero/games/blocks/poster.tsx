/**
 * Poster breaker before Play: the scene of the game. The paddle and ball, a faint "48", a circle and a band on the
 * open half; the colour wall of glyph blocks, four of them gone so the start of the name shows through. Sideways on
 * the strip, upright (wall on top) on a phone, so Play never covers the wall. Theme colours only; Studio's tile
 * colours where the theme has them.
 */
import { useId } from 'react';

const TONES = [
  ['var(--studio-tile-1, var(--accent))', 'var(--studio-tile-1-fg, var(--accent-fg))'],
  ['var(--studio-tile-2, var(--fg))', 'var(--studio-tile-2-fg, var(--bg))'],
  ['var(--studio-tile-3, var(--fg-muted))', 'var(--studio-tile-3-fg, var(--bg))'],
  ['var(--studio-tile-4, var(--accent))', 'var(--studio-tile-4-fg, var(--accent-fg))'],
  ['var(--studio-tile-5, var(--fg))', 'var(--studio-tile-5-fg, var(--bg))'],
  ['var(--studio-tile-6, var(--fg-muted))', 'var(--studio-tile-6-fg, var(--bg))']
] as const;

/** The wall is 6 blocks deep (from the paddle) and 8 wide; `gone` are the broken blocks as [deep, wide]. */
const DEEP = 6;
const WIDE = 8;

type Box = { x: number; y: number; w: number; h: number };

/** The shape printed on a block, like the game's: a dot, a bar, three bars, a quarter circle or none. */
function Glyph({ kind, b, color }: { kind: number; b: Box; color: string }) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const m = Math.min(b.w, b.h);
  if (kind === 0) return <circle cx={cx} cy={cy} r={m * 0.16} fill={color} />;
  if (kind === 1)
    return <rect x={cx - b.w * 0.25} y={cy - m * 0.06} width={b.w * 0.5} height={m * 0.12} fill={color} />;
  if (kind === 2)
    return (
      <g fill={color}>
        {[-1, 0, 1].map((i) => (
          <rect key={i} x={cx + i * m * 0.22 - m * 0.05} y={cy - m * 0.2} width={m * 0.1} height={m * 0.4} />
        ))}
      </g>
    );
  if (kind === 3)
    return (
      <path d={`M${b.x} ${b.y + b.h} v${-m * 0.5} a${m * 0.5} ${m * 0.5} 0 0 1 ${m * 0.5} ${m * 0.5} Z`} fill={color} />
    );
  return null;
}

/** One shape of the scene: `wall` maps a block (deep, wide) to its box; the name runs along the wall. */
type Shape = {
  view: [number, number];
  wall: (d: number, w: number) => Box;
  card: Box;
  gone: [number, number][];
  paddle: Box;
  face: Box;
  ball: Box;
  trail: string;
  lives: [number, number][];
  life: number;
  count: { x: number; y: number; size: number };
  circle: { cx: number; cy: number; r: number };
  band: string;
};

const WIDE_SHAPE: Shape = {
  view: [400, 116],
  // Sideways: the paddle left, the wall right, its depth along x and its width down.
  wall: (d, w) => ({ x: 248 + d * 23.5, y: 12 + w * 11.75, w: 23.5, h: 11.75 }),
  card: { x: 248, y: 12, w: 141, h: 94 },
  gone: [
    [0, 3],
    [1, 3],
    [0, 4],
    [1, 4]
  ],
  paddle: { x: 20, y: 34, w: 8, h: 30 },
  face: { x: 28, y: 34, w: 3, h: 30 },
  ball: { x: 70, y: 52, w: 8, h: 8 },
  trail: 'M31 49 L70 56',
  lives: [
    [8, 82],
    [8, 92],
    [8, 102]
  ],
  life: 6,
  count: { x: 140, y: 100, size: 96 },
  circle: { cx: 120, cy: 112, r: 100 },
  band: 'M0 116 L230 0 L262 0 L32 116 Z'
};

const NARROW_SHAPE: Shape = {
  view: [300, 225],
  // Upright: the wall on top, under the scoreboard, its depth up from the paddle and its width across.
  wall: (d, w) => ({ x: 10 + w * 35, y: 36 + (DEEP - 1 - d) * 12, w: 35, h: 12 }),
  card: { x: 10, y: 36, w: 280, h: 72 },
  gone: [
    [2, 0],
    [2, 1],
    [3, 0],
    [3, 1]
  ],
  paddle: { x: 26, y: 200, w: 60, h: 10 },
  face: { x: 26, y: 197, w: 60, h: 3 },
  ball: { x: 120, y: 160, w: 10, h: 10 },
  trail: 'M60 196 L122 170',
  lives: [
    [222, 214],
    [240, 214],
    [258, 214]
  ],
  life: 10,
  count: { x: 150, y: 210, size: 110 },
  circle: { cx: 60, cy: 225, r: 110 },
  band: 'M0 200 L300 110 L300 140 L0 230 Z'
};

function Scene({ s, name, clip, className }: { s: Shape; name: string; clip: string; className: string }) {
  const [vw, vh] = s.view;
  const upright = s === NARROW_SHAPE;
  const grid = [];
  for (let x = 20; x < vw; x += 20) grid.push(<rect key={`x${x}`} x={x} y={0} width={0.4} height={vh} />);
  for (let y = 20; y < vh; y += 20) grid.push(<rect key={`y${y}`} x={0} y={y} width={vw} height={0.4} />);
  const gone = (d: number, w: number) => s.gone.some(([gd, gw]) => gd === d && gw === w);
  const blocks = [];
  for (let d = 0; d < DEEP; d++)
    for (let w = 0; w < WIDE; w++) {
      if (gone(d, w)) continue;
      const b = s.wall(d, w);
      const [fill, on] = TONES[(d * 7 + w * 13 + d * w) % TONES.length]!;
      blocks.push(
        <g key={`${d}-${w}`}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={fill} stroke="var(--bg)" strokeWidth="0.8" />
          <Glyph kind={(d * 11 + w * 5 + d * w * 3) % 6} b={b} color={on} />
        </g>
      );
    }
  const c = s.card;
  return (
    <svg className={className} viewBox={`0 0 ${vw} ${vh}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id={clip}>
          {s.gone.map(([d, w]) => {
            const b = s.wall(d, w);
            return <rect key={`${d}-${w}`} x={b.x} y={b.y} width={b.w} height={b.h} />;
          })}
        </clipPath>
      </defs>
      {/* The open half: a faint circle and band, a paste-up grid and the count of blocks left. */}
      <circle cx={s.circle.cx} cy={s.circle.cy} r={s.circle.r} fill="var(--accent)" opacity="0.1" />
      <path d={s.band} fill="var(--fg)" opacity="0.05" />
      <g fill="var(--fg)" opacity="0.08">
        {grid}
      </g>
      <text
        x={s.count.x}
        y={s.count.y}
        textAnchor="middle"
        fill="var(--fg)"
        opacity="0.1"
        fontSize={s.count.size}
        fontWeight="800"
        style={{ fontFamily: 'var(--font-heading)' }}
      >
        48
      </text>
      {/* The wall's print shadow and the name card under it. */}
      <rect x={c.x + 4} y={c.y + 4} width={c.w} height={c.h} fill="var(--fg)" />
      <rect x={c.x} y={c.y} width={c.w} height={c.h} fill="var(--bg)" />
      <g clipPath={`url(#${clip})`}>
        <text
          x={c.x + c.w / 2}
          y={c.y + c.h * 0.78}
          textAnchor="middle"
          fill="var(--fg)"
          fontSize={c.h * 0.8}
          fontWeight="800"
          textLength={c.w * 0.94}
          lengthAdjust="spacingAndGlyphs"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {name.toUpperCase()}
        </text>
        <rect
          x={c.x + c.w * 0.03}
          y={c.y + c.h * 0.86}
          width={c.w * 0.94}
          height={upright ? 3 : 2.5}
          fill="var(--accent)"
        />
      </g>
      {blocks}
      {/* The paddle with its accent face and grip marks, the ball and its dashed serve line, the balls left. */}
      <path d={s.trail} stroke="var(--fg-muted)" strokeWidth="1" strokeDasharray="3 3" fill="none" />
      <rect
        x={s.paddle.x + 3}
        y={s.paddle.y + 3}
        width={s.paddle.w}
        height={s.paddle.h}
        fill="var(--fg)"
        opacity="0.2"
      />
      <rect x={s.paddle.x} y={s.paddle.y} width={s.paddle.w} height={s.paddle.h} fill="var(--fg)" />
      <rect x={s.face.x} y={s.face.y} width={s.face.w} height={s.face.h} fill="var(--accent)" />
      <rect x={s.ball.x + 2} y={s.ball.y + 2} width={s.ball.w} height={s.ball.h} fill="var(--fg)" opacity="0.2" />
      <rect x={s.ball.x} y={s.ball.y} width={s.ball.w} height={s.ball.h} fill="var(--fg)" />
      <rect
        x={s.ball.x + s.ball.w * 0.3}
        y={s.ball.y + s.ball.h * 0.3}
        width={s.ball.w * 0.4}
        height={s.ball.h * 0.4}
        fill="var(--accent)"
      />
      {s.lives.map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width={s.life} height={s.life} fill="var(--fg)" />
          <rect
            x={x + s.life * 0.3}
            y={y + s.life * 0.3}
            width={s.life * 0.4}
            height={s.life * 0.4}
            fill="var(--accent)"
          />
        </g>
      ))}
    </svg>
  );
}

/** The two shapes swap at the width where the game turns upright (33em, as in games.css). */
const SWAP = `.pf-blocks-poster svg{position:absolute;inset:0;width:100%;height:100%}
.pf-blocks-poster .pf-poster-narrow{display:none}
@container (max-width: 33em){.pf-blocks-poster .pf-poster-wide{display:none}.pf-blocks-poster .pf-poster-narrow{display:block}}`;

export default function BlocksPoster({ name = 'Hassaan' }: { name?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <div className="pf-game-poster pf-blocks-poster" aria-hidden="true" style={{ background: 'var(--bg)' }}>
      <style>{SWAP}</style>
      <Scene s={WIDE_SHAPE} name={name} clip={`pf-blocks-${id}w`} className="pf-poster-wide" />
      <Scene s={NARROW_SHAPE} name={name} clip={`pf-blocks-${id}n`} className="pf-poster-narrow" />
    </div>
  );
}
