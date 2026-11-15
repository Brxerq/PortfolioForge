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
import { BAND, BAND_GREY, BEAD, BEAD_GREY, HEAD, HEAD_BIT_GREY as HEAD_GREY, HEAD_DONE } from './sprites';
import { FEEL } from './config';
import type { Cell, Snake } from './rules';

/** The grid on this field: cells across and down, the cell size and the top left, in units. */
export function grid({ w, h, top }: View) {
  const cell = w >= 400 ? FEEL.cell : w / FEEL.phoneCols;
  // A little room at the sides.
  const cols = Math.floor((w - 6) / cell);
  const rows = Math.max(4, Math.floor((h - top - 2) / cell));
  return { cols, rows, cell, x: (w - cols * cell) / 2, y: h - rows * cell - Math.max(0, (h - top - rows * cell) / 2) };
}

/** The effects around the rules: bursts, pop-ups, a shake. Draw-only. Particle places are in cells. */
export type Fx = { bits: Particle[]; pops: { x: number; y: number; life: number }[]; shake: Shake; flash: number };
export const fx = (): Fx => ({ bits: [], pops: [], shake: { time: 0, amp: 0 }, flash: 0 });

export function react(f: Fx, s: Snake, ink: Ink | null, dt: number) {
  stepParticles(f.bits, dt, 0);
  stepShake(f.shake, dt);
  f.flash = Math.max(0, f.flash - dt);
  for (const p of f.pops) {
    p.life -= dt;
    p.y -= 2.2 * dt;
  }
  f.pops = f.pops.filter((p) => p.life > 0);
  if (!ink) return;
  const at = s.eatenAt;
  if (s.happened.includes('eat') && at) {
    burst(f.bits, at.x + 0.5, at.y + 0.5, ink.danger, { n: 8, speed: 4, life: 0.45 });
    f.pops.push({ x: at.x + 0.5, y: at.y - 0.3, life: 0.8 });
  }
  const h = s.body[0]!;
  if (s.happened.includes('bite')) {
    burst(f.bits, h.x + 0.5, h.y + 0.5, ink.danger, { n: 12, speed: 6, life: 0.7 });
    shake(f.shake, 2, 0.2);
    f.flash = 0.35;
  }
  // Time is up: sparks from the head and the tail end.
  if (s.happened.includes('time'))
    for (const b of [h, s.body[s.body.length - 1]!])
      burst(f.bits, b.x + 0.5, b.y + 0.5, ink.accent, { n: 10, speed: 5, life: 0.8 });
}

/** Where a bead is drawn: between its last cell and its cell, `p` of the way (no slide across a wrapped edge). */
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
  // The board: every other cell shaded, a dot in each cell, a brighter one every 5 cells, and a thin frame.
  ctx.fillStyle = ink.muted;
  ctx.globalAlpha = ink.dark ? 0.06 : 0.08;
  for (let y = 0; y < s.rows; y++) for (let x = y % 2; x < s.cols; x += 2) ctx.fillRect(x * c, y * c, c, c);
  for (let y = 0; y < s.rows; y++)
    for (let x = 0; x < s.cols; x++) {
      const major = x % 5 === 0 && y % 5 === 0;
      ctx.globalAlpha = major ? 0.55 : 0.22;
      const d = major ? 1.2 : 0.8;
      ctx.fillRect((x + 0.5) * c - d / 2, (y + 0.5) * c - d / 2, d, d);
    }
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = ink.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, s.cols * c, s.rows * c);
  ctx.globalAlpha = 1;

  // The bugs: scuttling on the spot, with a shadow, kept inside the board.
  const t = s.t;
  const bp = c / 7;
  const bw = BUG_FRAMES[0]![0]!.length * bp;
  const bh = BUG_FRAMES[0]!.length * bp;
  s.bugs.forEach((b, i) => {
    const bob = Math.abs(Math.sin(t * 9 + i * 2)) * bp * 0.8;
    const x = Math.max(0, Math.min(s.cols * c - bw, (b.x + 0.5) * c - bw / 2));
    const y = Math.max(bp, Math.min(s.rows * c - bh - bp, (b.y + 0.5) * c - bh / 2)) - bob;
    ctx.globalAlpha = ink.dark ? 0.2 : 0.14;
    ctx.fillStyle = ink.fg;
    ctx.beginPath();
    ctx.ellipse(x + bw / 2, y + bh + bob, bw * 0.4, bp, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    sprite(ctx, ink, BUG_FRAMES[(Math.floor(t * 8) + i) % 2]!, x, y, bp);
  });

  // The snake, tail first so the head is on top: a bead of dots a cell, sliding from cell to cell.
  const p = still ? 1 : Math.max(0, Math.min(1, 1 - s.wait / s.every));
  const n = s.body.length;
  const px = c / 5;
  const at = s.body.map((b, i) => slide(i === n - 1 ? s.was : s.body[i + 1]!, b, p));
  for (let i = n - 1; i >= 1; i--) {
    const a = at[i]!;
    const band = i % 3 === 2;
    const map = s.bit ? (band ? BAND_GREY : BEAD_GREY) : band ? BAND : BEAD;
    // The tail end tapers.
    const k = i >= n - 2 ? 0.7 + 0.15 * (n - 1 - i) : 1;
    sprite(ctx, ink, map, (a.x + 0.5) * c - 2.5 * px * k, (a.y + 0.5) * c - 2.5 * px * k, px * k);
  }
  // The head, turned the way it goes, with its tongue always out and flicking.
  const hd = at[0]!;
  ctx.save();
  ctx.translate((hd.x + 0.5) * c, (hd.y + 0.5) * c);
  ctx.rotate((s.dir * Math.PI) / 2);
  if (!s.bit) {
    const len = 2 + Math.round(1 + Math.sin(t * 14));
    ctx.fillStyle = ink.danger;
    for (let i = 0; i < len; i++) ctx.fillRect(3.5 * px + i * px * 0.8, -px * 0.25, px * 0.7, px * 0.5);
    const tip = 3.5 * px + len * px * 0.8;
    ctx.fillRect(tip, -px * 0.9, px * 0.6, px * 0.5);
    ctx.fillRect(tip, px * 0.4, px * 0.6, px * 0.5);
  }
  sprite(ctx, ink, s.bit ? HEAD_GREY : s.over ? HEAD_DONE : HEAD, -3.5 * px, -3.5 * px, px);
  ctx.restore();

  // Bursts and "+1" pop-ups in the full accent colour.
  ctx.save();
  ctx.scale(c, c);
  drawParticles(ctx, f.bits, 0.25);
  ctx.restore();
  font(ctx, ink.mono, Math.max(10, c * 1.5), 700);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink.accent;
  for (const pop of f.pops) {
    ctx.globalAlpha = Math.min(1, pop.life / 0.25);
    ctx.fillText('+1', pop.x * c, Math.max(c * 1.2, pop.y * c));
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // A bite flashes the field in the danger colour.
  if (f.flash > 0) {
    ctx.globalAlpha = 0.2 * (f.flash / 0.35);
    ctx.fillStyle = ink.danger;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
}
