import { font, type Ink, type View } from '../canvas';
import { drawParticles, type Particle } from '../pixels';
import { ACROSS, ALONG, block, sizes, type Breaker } from './rules';

/** Where the field sits on the canvas, and which way it faces: sideways (paddle left) or upright (paddle at the bottom). */
/** `u` sizes the effects: a unit is about 3 screen pixels on the strip and 1 on a phone. */
export type Layout = { upright: boolean; ox: number; oy: number; len: number; wide: number; u: number };

export function layout({ w, h, top }: View): Layout {
  // A 4:3 field (a phone, or a narrow game up to 400 units wide) stands upright.
  if (h / w > 0.5) {
    const oy = top + 4;
    return { upright: true, ox: 8, oy, len: h - oy - 8, wide: w - 16, u: Math.min(2.2, Math.max(1, h / 116)) };
  }
  const oy = Math.max(top, 6);
  return { upright: false, ox: 8, oy, len: w - 16, wide: h - oy - 6, u: 1 };
}

/** A point of the field (along, across) on the canvas. */
const at = (l: Layout, a: number, c: number) =>
  l.upright ? { x: l.ox + c, y: l.oy + l.len - a } : { x: l.ox + a, y: l.oy + c };
/** A box of the field on the canvas. */
export function box(l: Layout, a0: number, a1: number, c0: number, c1: number) {
  const p = at(l, a0, c0);
  const q = at(l, a1, c1);
  return { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), w: Math.abs(q.x - p.x), h: Math.abs(q.y - p.y) };
}
export const point = at;

/** A block's flat fill and the colour of the shapes printed on it. */
export type Tile = { fill: string; on: string };

const FALLBACK = [
  ['--accent', '--accent-fg'],
  ['--fg', '--bg'],
  ['--surface-2', '--fg'],
  ['--fg-muted', '--bg'],
  ['--border', '--fg'],
  ['--accent', '--accent-fg']
];
const cache = new WeakMap<Ink, Tile[]>();

/**
 * Studio's six poster fills (`--studio-tile-N` and its `-fg`), read through a hidden probe next to the canvas; in
 * another theme, the page's own tokens instead.
 */
export function tiles(canvas: HTMLCanvasElement, ink: Ink): Tile[] {
  const kept = cache.get(ink);
  if (kept) return kept;
  const probe = document.createElement('span');
  probe.style.display = 'none';
  (canvas.parentElement ?? document.body).appendChild(probe);
  const read = (v: string) => {
    probe.style.color = v;
    return getComputedStyle(probe).color;
  };
  const list = FALLBACK.map(([fill, on], i) => ({
    fill: read(`var(--studio-tile-${i + 1}, var(${fill}))`),
    on: read(`var(--studio-tile-${i + 1}-fg, var(${on}))`)
  }));
  probe.remove();
  cache.set(ink, list);
  return list;
}

/** The tile of block (i, j): a diagonal poster pattern, so neighbours differ. */
export const tileOf = (i: number, j: number) => (i * 2 + j * 3 + ((i * j) % 2)) % 6;

/** Effects that are not rules: particles, a block popping, "+10", the shake and flash. */
export type Fx = {
  particles: Particle[];
  pops: { i: number; j: number; life: number }[];
  texts: { x: number; y: number; life: number; text: string }[];
  trail: { a: number; c: number }[];
  /** Seconds left of the paddle's squash, the ball's squash and the red flash. */
  squash: number;
  ballSquash: number;
  flash: number;
  shake: { x: number; y: number };
  /** Seconds since the start, for idle motion. */
  clock: number;
};

export const newFx = (): Fx => ({
  particles: [],
  pops: [],
  texts: [],
  trail: [],
  squash: 0,
  ballSquash: 0,
  flash: 0,
  shake: { x: 0, y: 0 },
  clock: 0
});

/** The name in the biggest heavy type that fits the box, on one line or two. */
function fitName(ctx: CanvasRenderingContext2D, ink: Ink, name: string, w: number, h: number) {
  const text = name.trim().toLocaleUpperCase() || '★';
  const words = text.split(/\s+/);
  const tries: string[][] = [[text]];
  if (words.length > 1) {
    let best = 1;
    let diff = Infinity;
    for (let k = 1; k < words.length; k++) {
      const d = Math.abs(words.slice(0, k).join(' ').length - words.slice(k).join(' ').length);
      if (d < diff) [best, diff] = [k, d];
    }
    tries.push([words.slice(0, best).join(' '), words.slice(best).join(' ')]);
  }
  let pick = { lines: tries[0]!, size: 0 };
  for (const lines of tries) {
    font(ctx, ink.display, 100, 900);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const size = Math.min((w * 0.92 * 100) / widest, (h * 0.86) / (lines.length * 0.86));
    if (size > pick.size) pick = { lines, size };
  }
  return pick;
}

export function paint(
  ctx: CanvasRenderingContext2D,
  ink: Ink,
  tileSet: Tile[],
  g: Breaker,
  fx: Fx,
  l: Layout,
  view: View,
  name: string,
  over: boolean
) {
  const s = sizes(g.field);
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.save();
  ctx.translate(fx.shake.x, fx.shake.y);

  // Back layer: poster shapes printed faintly on the wall behind the game, a big circle and a band.
  ctx.globalAlpha = ink.dark ? 0.08 : 0.1;
  ctx.fillStyle = ink.accent;
  const big = Math.max(view.w, view.h) * 0.32;
  const near = at(l, g.field.len * 0.22, g.field.wide * 0.7);
  ctx.beginPath();
  ctx.arc(near.x, near.y, big, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ink.fg;
  ctx.globalAlpha = ink.dark ? 0.07 : 0.05;
  ctx.save();
  ctx.translate(view.w * 0.35, view.h * 0.5);
  ctx.rotate(-0.5);
  ctx.fillRect(-view.w, -big * 0.18, view.w * 2, big * 0.36);
  ctx.restore();
  // A paste-up board: fine lines every 16 units, a little stronger every 4th.
  ctx.fillStyle = ink.fg;
  for (let x = 0, n = 0; x < view.w; x += 16, n++) {
    ctx.globalAlpha = n % 4 ? 0.04 : 0.09;
    ctx.fillRect(x, 0, 0.5, view.h);
  }
  for (let y = 0, n = 0; y < view.h; y += 16, n++) {
    ctx.globalAlpha = n % 4 ? 0.04 : 0.09;
    ctx.fillRect(0, y, view.w, 0.5);
  }
  ctx.globalAlpha = 1;

  // The wall's panel: the name in heavy type, hidden behind the blocks.
  const first = block(g.field, 0, 0);
  const last = block(g.field, ALONG - 1, ACROSS - 1);
  const wall = box(l, first.a0, last.a1, first.c0, last.c1);
  // A hard print shadow under the poster.
  ctx.fillStyle = ink.fg;
  ctx.fillRect(wall.x + 2.5, wall.y + 2.5, wall.w, wall.h);
  ctx.fillStyle = ink.surface;
  ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
  const fit = fitName(ctx, ink, name, wall.w, wall.h);
  font(ctx, ink.display, fit.size, 900);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink.fg;
  // Stretched tall to fill the poster, like condensed wood type.
  const lh = fit.size * 0.8;
  const tall = Math.max(1, Math.min(2.4, (wall.h * 0.78) / (fit.lines.length * lh)));
  ctx.save();
  ctx.translate(wall.x + wall.w / 2, wall.y + wall.h / 2);
  ctx.scale(1, tall);
  fit.lines.forEach((line, k) => {
    ctx.fillText(line, 0, (k - (fit.lines.length - 1) / 2) * lh + fit.size * 0.04, wall.w * 0.96);
  });
  ctx.restore();
  // An accent rule under the name, like a poster's underline.
  ctx.fillStyle = ink.accent;
  const ruleY = wall.y + wall.h / 2 + (fit.lines.length * lh * tall) / 2 + 1;
  ctx.fillRect(wall.x + wall.w * 0.1, Math.min(wall.y + wall.h - 4, ruleY), wall.w * 0.8, Math.max(2, fit.size * 0.07));

  // The blocks: flat poster fills with a printed shape on some, a 1 unit gutter that lets the name show through.
  const gutter = 0.8;
  for (let i = 0; i < ALONG; i++)
    for (let j = 0; j < ACROSS; j++) {
      if (g.broken[i * ACROSS + j]) continue;
      const k = block(g.field, i, j);
      const r = box(l, k.a0, k.a1, k.c0, k.c1);
      const tile = tileSet[tileOf(i, j)]!;
      const x = r.x + gutter;
      const y = r.y + gutter;
      const bw = r.w - gutter * 2;
      const bh = r.h - gutter * 2;
      ctx.fillStyle = tile.fill;
      ctx.fillRect(x, y, bw, bh);
      ctx.fillStyle = tile.on;
      const m = Math.min(bw, bh);
      switch ((i * 3 + j * 5) % 7) {
        case 0: // a dot
          ctx.beginPath();
          ctx.arc(x + bw / 2, y + bh / 2, m * 0.22, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 2: // a bar
          ctx.fillRect(x + bw * 0.25, y + bh / 2 - m * 0.08, bw * 0.5, m * 0.16);
          break;
        case 4: // a quarter circle in a corner
          ctx.beginPath();
          ctx.moveTo(x, y + bh);
          ctx.arc(x, y + bh, m * 0.62, -Math.PI / 2, 0);
          ctx.closePath();
          ctx.fill();
          break;
        case 5: // three stripes
          for (let q = 0; q < 3; q++) ctx.fillRect(x + bw * (0.2 + q * 0.25), y + bh * 0.25, bw * 0.08, bh * 0.5);
          break;
      }
    }
  // A block just broken pops: a flash of its fill that grows and fades.
  for (const p of fx.pops) {
    const k = block(g.field, p.i, p.j);
    const r = box(l, k.a0, k.a1, k.c0, k.c1);
    const t = 1 - p.life / 0.25;
    const grow = 1 + t * 0.5;
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.fillStyle = t < 0.3 ? ink.bg : tileSet[tileOf(p.i, p.j)]!.fill;
    ctx.fillRect(r.x + (r.w * (1 - grow)) / 2, r.y + (r.h * (1 - grow)) / 2, r.w * grow, r.h * grow);
    ctx.globalAlpha = 1;
  }
  // Crop marks at the poster's corners.
  ctx.strokeStyle = ink.muted;
  ctx.lineWidth = 0.8;
  for (const [cx, cy, dx, dy] of [
    [wall.x, wall.y, -1, -1],
    [wall.x + wall.w, wall.y, 1, -1],
    [wall.x, wall.y + wall.h, -1, 1],
    [wall.x + wall.w, wall.y + wall.h, 1, 1]
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 2, cy);
    ctx.lineTo(cx + dx * 6, cy);
    ctx.moveTo(cx, cy + dy * 2);
    ctx.lineTo(cx, cy + dy * 6);
    ctx.stroke();
  }

  // The serve line: a dashed aim from the resting ball.
  if (g.resting !== null && !over) {
    const side = g.paddle < g.field.wide / 2 ? 1 : -1;
    const from = at(l, g.ball.a, g.ball.c);
    const to = at(l, g.ball.a + 40, g.ball.c + side * 12);
    ctx.setLineDash([3, 3]);
    ctx.lineDashOffset = -fx.clock * 20;
    ctx.strokeStyle = ink.muted;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // The ball's trail: squares that fade and shrink.
  fx.trail.forEach((p, k) => {
    const q = at(l, p.a, p.c);
    const f = (k + 1) / (fx.trail.length + 1);
    const size = s.r * 2 * (0.4 + f * 0.5);
    ctx.globalAlpha = f * 0.45;
    ctx.fillStyle = ink.accent;
    ctx.fillRect(q.x - size / 2, q.y - size / 2, size, size);
  });
  ctx.globalAlpha = 1;

  // The ball: a square, squashed for a moment after a bounce, with a hard shadow.
  if (!over || g.balls > 0) {
    const b = at(l, g.ball.a, g.ball.c);
    const sq = fx.ballSquash > 0 ? 1 + (fx.ballSquash / 0.12) * 0.35 : 1;
    const bw = s.r * 2 * sq;
    const bh = (s.r * 2) / sq;
    ctx.fillStyle = ink.fg;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(b.x - bw / 2 + 1.5 * l.u, b.y - bh / 2 + 1.5 * l.u, bw, bh);
    ctx.globalAlpha = 1;
    ctx.fillRect(b.x - bw / 2, b.y - bh / 2, bw, bh);
    ctx.fillStyle = ink.accent;
    ctx.fillRect(b.x - bw / 2 + bw * 0.3, b.y - bh / 2 + bh * 0.3, bw * 0.4, bh * 0.4);
  }

  // The paddle: a block of ink with an accent face, stretched across and thinned for a moment after a hit.
  const st = fx.squash > 0 ? fx.squash / 0.12 : 0;
  const half = s.half * (1 + st * 0.12);
  const thick = s.thick * (1 - st * 0.3);
  const pad = box(l, s.face, s.face + thick, g.paddle - half, g.paddle + half);
  ctx.fillStyle = ink.fg;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(pad.x + 2 * l.u, pad.y + 2 * l.u, pad.w, pad.h);
  ctx.globalAlpha = 1;
  ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
  const faceBox = box(l, s.face + thick * 0.6, s.face + thick, g.paddle - half, g.paddle + half);
  ctx.fillStyle = ink.accent;
  ctx.fillRect(faceBox.x, faceBox.y, faceBox.w, faceBox.h);

  // Balls left: squares in the near corner.
  for (let k = 0; k < g.balls; k++) {
    const p = l.upright
      ? { x: l.ox + 2 + k * 8 * l.u, y: l.oy + l.len - 5 * l.u }
      : { x: l.ox - 5, y: l.oy + l.wide - 6 - k * 8 };
    ctx.fillStyle = ink.fg;
    ctx.fillRect(p.x, p.y, 5 * l.u, 5 * l.u);
  }

  drawParticles(ctx, fx.particles, 2.4 * l.u);
  // "+10" pop-ups in the display type.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of fx.texts) {
    const t = 1 - p.life / 0.6;
    ctx.globalAlpha = Math.min(1, p.life / 0.2);
    font(ctx, ink.display, (9 + (t < 0.15 ? t * 20 : 3)) * l.u, 900);
    ctx.lineWidth = 2.5 * l.u;
    ctx.strokeStyle = ink.bg;
    ctx.strokeText(p.text, p.x, p.y - t * 10 * l.u);
    ctx.fillStyle = ink.fg;
    ctx.fillText(p.text, p.x, p.y - t * 10 * l.u);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // A red flash when a ball is lost.
  if (fx.flash > 0) {
    ctx.globalAlpha = (fx.flash / 0.25) * 0.18;
    ctx.fillStyle = ink.danger;
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.globalAlpha = 1;
  }
}
