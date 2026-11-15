import { font, type Ink, type View } from '../canvas';
import {
  burst,
  drawParticles,
  drawPixels,
  groundShadow,
  shake,
  shakeOffset,
  stepParticles,
  stepShake,
  type Particle,
  type PixelMap,
  type Shake
} from '../pixels';
import { FEEL } from './config';
import { STEPS, type Cell, type Snake } from './rules';

/** A pixel bug to eat, 8 by 7, its legs scuttling. d danger, e the background (eyes), m muted (legs). */
export const BUG_FRAMES: PixelMap[] = [
  ['.m....m.', '..m..m..', '.dddddd.', 'dedddded', 'dddddddd', '.dddddd.', 'm.m..m.m'],
  ['..m..m..', '.m....m.', '.dddddd.', 'dedddded', 'dddddddd', '.dddddd.', '.m.mm.m.']
];

/** The grid on this field: cells across and down, the cell size and the top left, in units. */
export function grid({ w, h, top }: View) {
  const cell = w >= 400 ? FEEL.cell : w / FEEL.phoneCols;
  // A little room at the sides, so a bug in the edge column is not cut off.
  const cols = Math.floor((w - 6) / cell);
  const rows = Math.max(4, Math.floor((h - top - 2) / cell));
  return { cols, rows, cell, x: (w - cols * cell) / 2, y: h - rows * cell - Math.max(0, (h - top - rows * cell) / 2) };
}

/** The effects around the rules: bursts, pop-ups, a shake. Draw-only. Particle places are in cells. */
export type Fx = { bits: Particle[]; pops: { x: number; y: number; life: number }[]; shake: Shake; flash: number };
export const fx = (): Fx => ({ bits: [], pops: [], shake: { time: 0, amp: 0 }, flash: 0 });

export function react(f: Fx, s: Snake, ink: Ink | null, dt: number, eaten: Cell | null) {
  stepParticles(f.bits, dt, 0);
  stepShake(f.shake, dt);
  f.flash = Math.max(0, f.flash - dt);
  for (const p of f.pops) {
    p.life -= dt;
    p.y -= 2.2 * dt;
  }
  f.pops = f.pops.filter((p) => p.life > 0);
  if (!ink) return;
  if (eaten) {
    burst(f.bits, eaten.x + 0.5, eaten.y + 0.5, ink.danger, { n: 8, speed: 4, life: 0.45 });
    f.pops.push({ x: eaten.x + 0.5, y: eaten.y - 0.2, life: 0.7 });
  }
  if (s.happened.includes('bite')) {
    const h = s.body[0]!;
    burst(f.bits, h.x + 0.5, h.y + 0.5, ink.accent, { n: 10, speed: 5, life: 0.6 });
    shake(f.shake, 2, 0.2);
    f.flash = 0.3;
  }
}

/** Where a body dot is drawn: between its last cell and its cell, `p` of the way (no slide across a wrapped edge). */
function slide(from: Cell, to: Cell, p: number) {
  if (Math.abs(from.x - to.x) > 1 || Math.abs(from.y - to.y) > 1) return to;
  return { x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p };
}

export function paint(ctx: CanvasRenderingContext2D, ink: Ink, s: Snake, f: Fx, view: View, still: boolean) {
  const { w, h } = view;
  const g = grid(view);
  const c = g.cell;
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, w, h);
  const sh = still ? { x: 0, y: 0 } : shakeOffset(f.shake);
  ctx.save();
  ctx.translate(g.x + sh.x, g.y + sh.y);
  // The grid: a faint dot in every cell, a brighter one every 5 cells, and a thin frame.
  ctx.fillStyle = ink.muted;
  for (let y = 0; y < s.rows; y++)
    for (let x = 0; x < s.cols; x++) {
      const major = x % 5 === 0 && y % 5 === 0;
      ctx.globalAlpha = major ? 0.55 : 0.22;
      const d = major ? 1.2 : 0.8;
      ctx.fillRect((x + 0.5) * c - d / 2, (y + 0.5) * c - d / 2, d, d);
    }
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = ink.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, s.cols * c, s.rows * c);
  ctx.globalAlpha = 1;

  // The bug: scuttling on the spot, with its shadow.
  const t = s.t;
  // The bug is a little bigger than a cell, so it reads at a glance.
  const px = c / 6;
  const bob = Math.abs(Math.sin(t * 9)) * px * 0.8;
  groundShadow(ctx, (s.bug.x + 0.5) * c, (s.bug.y + 0.95) * c, c * 0.8, ink.fg, ink.dark ? 0.2 : 0.15);
  drawPixels(
    ctx,
    BUG_FRAMES[Math.floor(t * 8) % 2]!,
    { d: ink.danger, e: ink.bg, m: ink.muted },
    (s.bug.x + 0.5) * c - 4 * px,
    (s.bug.y + 0.5) * c - 3.5 * px - bob,
    {
      size: px,
      round: true,
      glow: ink.dark ? 1.5 : 0
    }
  );

  // The snake, tail first so the head is on top: round dots, a bulge where a bug goes down, and a glow on a dark page.
  const p = still ? 1 : Math.max(0, Math.min(1, 1 - s.wait / s.every));
  const n = s.body.length;
  const colour = s.bit ? ink.muted : ink.accent;
  ctx.fillStyle = colour;
  if (ink.dark) {
    ctx.shadowColor = colour;
    ctx.shadowBlur = c * 0.5;
  }
  const at = s.body.map((b, i) => slide(i === n - 1 ? s.was : s.body[i + 1]!, b, p));
  // The spine joins the dots into one body (not across a wrapped edge).
  ctx.strokeStyle = colour;
  ctx.lineWidth = c * 0.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  at.forEach((a, i) => {
    const prev = at[i - 1];
    const x = (a.x + 0.5) * c;
    const y = (a.y + 0.5) * c;
    if (!prev || Math.abs(prev.x - a.x) > 1 || Math.abs(prev.y - a.y) > 1) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.shadowBlur = 0;
  for (let i = n - 1; i >= 0; i--) {
    const a = at[i]!;
    const taper = i > n - 4 ? (n - i) / 4 : 1;
    const fed = s.meals.includes(i) ? 0.12 : 0;
    const r = c * ((i === 0 ? 0.56 : 0.46) * (0.6 + 0.4 * taper) + fed);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc((a.x + 0.5) * c, (a.y + 0.5) * c, r, 0, Math.PI * 2);
    ctx.fill();
    // A dot-matrix sheen: a small light dot on each bead, darker every other bead.
    ctx.globalAlpha = i % 2 ? 0.35 : 0.18;
    ctx.fillStyle = ink.bg;
    ctx.beginPath();
    ctx.arc((a.x + 0.5) * c, (a.y + 0.5) * c, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  // The head's eyes look the way it goes; a short tongue flicks out now and then.
  const head = slide(s.body[1] ?? s.body[0]!, s.body[0]!, p);
  const d = STEPS[s.dir];
  const hx = (head.x + 0.5) * c;
  const hy = (head.y + 0.5) * c;
  const side = { x: -d.y, y: d.x };
  for (const k of [-1, 1]) {
    const ex = hx + d.x * c * 0.16 + side.x * k * c * 0.22;
    const ey = hy + d.y * c * 0.16 + side.y * k * c * 0.22;
    ctx.fillStyle = ink.bg;
    ctx.beginPath();
    ctx.arc(ex, ey, c * 0.15, 0, Math.PI * 2);
    ctx.fill();
    if (s.bit) {
      // Crossed out.
      ctx.strokeStyle = ink.fg;
      ctx.lineWidth = c * 0.06;
      ctx.beginPath();
      ctx.moveTo(ex - c * 0.08, ey - c * 0.08);
      ctx.lineTo(ex + c * 0.08, ey + c * 0.08);
      ctx.moveTo(ex + c * 0.08, ey - c * 0.08);
      ctx.lineTo(ex - c * 0.08, ey + c * 0.08);
      ctx.stroke();
    } else {
      ctx.fillStyle = ink.fg;
      ctx.beginPath();
      ctx.arc(ex + d.x * c * 0.05, ey + d.y * c * 0.05, c * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (!s.bit && Math.sin(t * 3) > 0.7) {
    ctx.strokeStyle = ink.danger;
    ctx.lineWidth = c * 0.08;
    const tx = hx + d.x * c * 0.5;
    const ty = hy + d.y * c * 0.5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + d.x * c * 0.25, ty + d.y * c * 0.25);
    ctx.stroke();
  }

  // Bursts and "+1" pop-ups.
  ctx.save();
  ctx.scale(c, c);
  drawParticles(ctx, f.bits, 0.2);
  ctx.restore();
  font(ctx, ink.mono, Math.max(7, c * 0.9), 700);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink.accent;
  for (const pop of f.pops) {
    ctx.globalAlpha = Math.min(1, pop.life / 0.3);
    ctx.fillText('+1', pop.x * c, pop.y * c);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // A bite flashes the field in the danger colour.
  if (f.flash > 0 && !still) {
    ctx.globalAlpha = 0.18 * (f.flash / 0.3);
    ctx.fillStyle = ink.danger;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
}
