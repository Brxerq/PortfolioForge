import { font, type Ink, type View } from '../canvas';
import {
  burst,
  drawParticles,
  shake,
  shakeOffset,
  stepParticles,
  stepShake,
  type Particle,
  type Shake
} from '../pixels';
import { sprite } from '../runner/draw';
import { BUG_FRAMES } from '../runner/sprites';
import type { Cell, Snake } from './rules';
import { bodyPath, grid } from './scene';

export type Fx = {
  bits: Particle[];
  pops: { x: number; y: number; life: number }[];
  shake: Shake;
};
export const fx = (): Fx => ({ bits: [], pops: [], shake: { time: 0, amp: 0 } });

export function react(f: Fx, s: Snake, ink: Ink | null, dt: number) {
  stepParticles(f.bits, dt, 0);
  stepShake(f.shake, dt);
  f.pops = f.pops.filter((p) => (p.life -= dt) > 0);
  if (!ink) return;
  if (s.happened.includes('eat') && s.eatenAt) {
    const p = s.eatenAt;
    burst(f.bits, p.x + 0.5, p.y + 0.5, ink.accent, { n: 8, speed: 3, life: 0.4 });
    f.pops.push({ x: p.x + 0.5, y: p.y + 0.5, life: 0.7 });
  }
  if (s.happened.includes('bite')) {
    const p = s.body[0]!;
    burst(f.bits, p.x + 0.5, p.y + 0.5, ink.danger, { n: 12, speed: 5, life: 0.6 });
    shake(f.shake, 2, 0.2);
  }
}

/** Interpolate through the nearest wrapped edge, rather than teleporting a whole cell. */
function slide(from: Cell, to: Cell, p: number, cols: number, rows: number) {
  let dx = to.x - from.x;
  let dy = to.y - from.y;
  if (Math.abs(dx) > 1) dx -= Math.sign(dx) * cols;
  if (Math.abs(dy) > 1) dy -= Math.sign(dy) * rows;
  return { x: from.x + dx * p, y: from.y + dy * p };
}

export function paint(ctx: CanvasRenderingContext2D, ink: Ink, s: Snake, f: Fx, view: View, still: boolean) {
  const g = grid(view);
  const c = g.cell;
  const bw = s.cols * c;
  const bh = s.rows * c;
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, view.w, view.h);
  const sh = still ? { x: 0, y: 0 } : shakeOffset(f.shake);
  ctx.save();
  ctx.translate(g.x + sh.x, g.y + sh.y);
  ctx.beginPath();
  ctx.rect(0, 0, bw, bh);
  ctx.clip();
  // A quiet field of points: nothing that looks like a wall or obstacle.
  ctx.fillStyle = ink.muted;
  ctx.globalAlpha = 0.13;
  for (let y = 0; y < s.rows; y++)
    for (let x = 0; x < s.cols; x++) {
      ctx.beginPath();
      ctx.arc((x + 0.5) * c, (y + 0.5) * c, c * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  ctx.globalAlpha = 1;
  for (const [i, b] of s.bugs.entries()) {
    const map = BUG_FRAMES[(Math.floor(s.t * 6) + i) % 2]!;
    const px = c / 9;
    ctx.fillStyle = ink.accent;
    ctx.globalAlpha = 0.12;
    ctx.beginPath();
    ctx.arc((b.x + 0.5) * c, (b.y + 0.5) * c, c * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    sprite(ctx, ink, map, (b.x + 0.5) * c - (map[0]!.length * px) / 2, (b.y + 0.5) * c - (map.length * px) / 2, px);
  }
  const p = still ? 1 : Math.max(0, Math.min(1, 1 - s.wait / s.every));
  const at = s.body.map((b, i) => slide(s.body[i + 1] ?? s.was, b, p, s.cols, s.rows));
  const path = new Path2D(bodyPath(at, c));
  // Duplicate the strokes over the edges, so a head or tail crossing an edge stays whole.
  for (const x of [-bw, 0, bw])
    for (const y of [-bh, 0, bh]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = s.bit ? ink.muted : ink.accent;
      ctx.lineWidth = c * 0.76;
      ctx.stroke(path);
      // A narrow highlight gives the continuous body some shape without a busy pixel texture.
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = ink.accentFg;
      ctx.lineWidth = c * 0.16;
      ctx.stroke(path);
      ctx.globalAlpha = 1;
      const head = at[0]!;
      ctx.translate((head.x + 0.5) * c, (head.y + 0.5) * c);
      ctx.rotate((s.dir * Math.PI) / 2);
      ctx.fillStyle = s.bit ? ink.muted : ink.accent;
      ctx.beginPath();
      ctx.roundRect(-c * 0.42, -c * 0.43, c * 0.95, c * 0.86, c * 0.28);
      ctx.fill();
      for (const side of [-1, 1]) {
        ctx.fillStyle = ink.accentFg;
        ctx.beginPath();
        ctx.arc(c * 0.18, side * c * 0.22, c * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  ctx.save();
  ctx.scale(c, c);
  drawParticles(ctx, f.bits, 0.16);
  ctx.restore();
  font(ctx, ink.mono, Math.max(10, c), 700);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink.fg;
  for (const pop of f.pops) {
    ctx.globalAlpha = Math.min(1, pop.life / 0.2);
    ctx.fillText('+1', pop.x * c, Math.max(c, (pop.y - 1 + pop.life) * c));
  }
  ctx.restore();
}
