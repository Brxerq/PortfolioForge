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
import { CHASE } from './config';
import { place, STEPS, type Chase, type Eraser } from './rules';
import { ERASER, grid, STAMP, wallBars } from './scene';

export type Fx = {
  bits: Particle[];
  pops: { x: number; y: number; life: number; text: string }[];
  shake: Shake;
  /** The walls as bars, made again only when the maze changes. */
  bars: { walls: Chase['walls'] | null; list: [number, number, number, number][] };
};
export const fx = (): Fx => ({ bits: [], pops: [], shake: { time: 0, amp: 0 }, bars: { walls: null, list: [] } });

export function react(f: Fx, c: Chase, ink: Ink | null, dt: number) {
  stepParticles(f.bits, dt, 0);
  stepShake(f.shake, dt);
  f.pops = f.pops.filter((p) => (p.life -= dt) > 0);
  if (!ink || !c.at) return;
  const { x, y } = c.at;
  if (c.happened.includes('can')) burst(f.bits, x + 0.5, y + 0.5, ink.accent, { n: 10, speed: 4, life: 0.5 });
  if (c.happened.includes('catch')) {
    burst(f.bits, x + 0.5, y + 0.5, ink.fg, { n: 10, speed: 4, life: 0.5 });
    f.pops.push({ x: x + 0.5, y: y + 0.5, life: 0.8, text: `+${CHASE.caught}` });
  }
  if (c.happened.includes('hit')) shake(f.shake, 2, 0.25);
}

function eraser(ctx: CanvasRenderingContext2D, ink: Ink, c: Chase, e: Eraser, size: number, t: number) {
  const at = place(e);
  const cx = (at.x + 0.5) * size;
  const cy = (at.y + 0.5) * size;
  const scared = c.fright > 0;
  // In the last seconds of the fright the erasers blink back to their own look.
  const blink = scared && c.fright < CHASE.blink && Math.floor(t * 6) % 2 === 0;
  const w = ERASER.w * size;
  const h = ERASER.h * size;
  // A small hop as it moves, so a still eraser reads as waiting.
  const hop = e.dir === -1 ? 0 : Math.abs(Math.sin(t * 14)) * size * 0.06;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2 - hop, w, h, ERASER.round * size);
  if (scared && !blink) {
    ctx.fillStyle = ink.bg;
    ctx.fill();
    ctx.strokeStyle = ink.muted;
    ctx.lineWidth = Math.max(1, size * 0.1);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = ink.danger;
  ctx.fill();
  // The band, and two eyes on it that look the way it goes.
  ctx.fillStyle = ink.bg;
  ctx.fillRect(cx - w / 2, cy - (ERASER.band * size) / 2 - hop, w, ERASER.band * size);
  const look = e.dir === -1 ? { x: 0, y: 0 } : STEPS[e.dir];
  ctx.fillStyle = ink.fg;
  for (const side of [-1, 1])
    ctx.fillRect(
      cx + side * w * 0.2 + look.x * size * 0.08 - size * 0.06,
      cy - size * 0.06 - hop,
      size * 0.12,
      size * 0.12
    );
}

export function paint(ctx: CanvasRenderingContext2D, ink: Ink, c: Chase, f: Fx, view: View, still: boolean) {
  const g = grid(view);
  const s = g.cell;
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, view.w, view.h);
  const sh = still ? { x: 0, y: 0 } : shakeOffset(f.shake);
  ctx.save();
  ctx.translate(g.x + sh.x, g.y + sh.y);
  ctx.beginPath();
  ctx.rect(0, 0, c.cols * s, c.rows * s);
  ctx.clip();
  if (f.bars.walls !== c.walls) f.bars = { walls: c.walls, list: wallBars(c.walls) };
  ctx.fillStyle = ink.fg;
  ctx.beginPath();
  for (const [x, y, w, h] of f.bars.list) ctx.rect(x * s, y * s, w * s, h * s);
  ctx.fill();
  // The dots, and the paint cans: a drop of the accent that swells.
  const swell = still ? 1 : 1 + Math.sin(c.t * 6) * 0.12;
  c.food.forEach((row, y) =>
    row.forEach((food, x) => {
      if (food === 1) {
        ctx.fillStyle = ink.muted;
        ctx.fillRect((x + 0.5) * s - s * 0.08, (y + 0.5) * s - s * 0.08, s * 0.16, s * 0.16);
      } else if (food === 2) {
        ctx.fillStyle = ink.accent;
        ctx.beginPath();
        ctx.arc((x + 0.5) * s, (y + 0.5) * s, s * 0.3 * swell, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );
  for (const e of c.erasers) if (e.out <= 0) eraser(ctx, ink, c, e, s, c.t);
  // The stamp; it blinks while the board holds after a lost life.
  if (!(c.hold > 0 && Math.floor(c.t * 8) % 2 === 0) || still) {
    const me = place(c.stamp);
    const cx = (me.x + 0.5) * s;
    const cy = (me.y + 0.5) * s;
    const size = STAMP.size * s;
    // It squashes a little along the way it goes, as if pressed on the paper.
    const moving = c.stamp.dir !== -1 && !still;
    const squash = moving ? 1 + Math.abs(Math.sin(c.t * 16)) * 0.1 : 1;
    const along = c.stamp.dir === 0 || c.stamp.dir === 2;
    const w = size * (along ? squash : 1 / squash);
    const h = size * (along ? 1 / squash : squash);
    ctx.fillStyle = c.over ? ink.muted : ink.accent;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - h / 2, w, h, STAMP.round * s);
    ctx.fill();
    const look = c.stamp.dir === -1 ? (c.stamp.want === -1 ? { x: 0, y: 0 } : STEPS[c.stamp.want]) : STEPS[c.stamp.dir];
    // Two eyes a little ahead, side by side across the way it looks (level when it looks nowhere).
    const across = look.x || look.y ? { x: -look.y, y: look.x } : { x: 1, y: 0 };
    ctx.fillStyle = ink.accentFg;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(
        cx + (look.x * STAMP.look + across.x * side * 0.18) * s,
        cy + (look.y * STAMP.look + across.y * side * 0.18) * s,
        STAMP.eye * s,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  ctx.save();
  ctx.scale(s, s);
  drawParticles(ctx, f.bits, 0.18);
  ctx.restore();
  font(ctx, ink.mono, Math.max(10, s * 1.2), 700);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink.fg;
  for (const pop of f.pops) {
    ctx.globalAlpha = Math.min(1, pop.life / 0.2);
    ctx.fillText(pop.text, pop.x * s, Math.max(s, (pop.y - 1 + pop.life) * s));
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // The lives left, as small stamps at the top left, under nothing.
  const life = Math.min(8, s * 0.9);
  for (let i = 0; i < c.lives; i++) {
    ctx.fillStyle = ink.accent;
    ctx.beginPath();
    ctx.roundRect(6 + i * (life + 4), Math.max(4, view.top - life - 4), life, life, life * 0.25);
    ctx.fill();
  }
}
