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
import { FEEL } from './config';
import type { Cell, Snake } from './rules';
import { decor, grid, LEVELS } from './scene';
import { BAND, BAND_GREY, BEAD, BEAD_GREY, HEAD, HEAD_BIT_GREY, HEAD_DONE } from './sprites';

/** The effects around the rules: bursts, pop-ups, a shake. Draw-only. Particle places are in cells. */
export type Fx = {
  bits: Particle[];
  /** "+1" pop-ups: their baseline in cells, drifting `dy` cells a second. */
  pops: { x: number; y: number; dy: number; life: number }[];
  shake: Shake;
  flash: number;
};
export const fx = (): Fx => ({ bits: [], pops: [], shake: { time: 0, amp: 0 }, flash: 0 });
/** How long a bite flashes the field. */
const FLASH = 0.2;

export function react(f: Fx, s: Snake, ink: Ink | null, dt: number) {
  stepParticles(f.bits, dt, 0);
  stepShake(f.shake, dt);
  f.flash = Math.max(0, f.flash - dt);
  for (const p of f.pops) {
    p.life -= dt;
    p.y += p.dy * dt;
  }
  f.pops = f.pops.filter((p) => p.life > 0);
  if (!ink) return;
  const at = s.eatenAt;
  if (s.happened.includes('eat') && at) {
    burst(f.bits, at.x + 0.5, at.y + 0.5, ink.danger, { n: 8, speed: 4, life: 0.45 });
    // One cell above the head (it is about 1.8 cells tall), rising no higher than the board's top; on the top two
    // rows, just under it, sinking.
    const up = at.y >= 2;
    const y = up ? Math.max(1, at.y - 1.4) : at.y + 2.9;
    f.pops.push({ x: at.x + 0.5, y, dy: up ? -Math.min(1.2, y - 1) : 1.2, life: 0.8 });
  }
  const h = s.body[0]!;
  if (s.happened.includes('bite')) {
    burst(f.bits, h.x + 0.5, h.y + 0.5, ink.danger, { n: 16, speed: 7, life: 0.7 });
    burst(f.bits, h.x + 0.5, h.y + 0.5, ink.fg, { n: 8, speed: 4, life: 0.5 });
    shake(f.shake, 2, 0.2);
    f.flash = FLASH;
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

/** The board under the game: every other cell shaded, a dot in each cell, and the dim decor of a terminal. */
function board(ctx: CanvasRenderingContext2D, ink: Ink, s: Snake, c: number) {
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
  const { lines, chips } = decor(s.cols, s.rows);
  ctx.fillStyle = ink.fg;
  for (const [x, y, len, level] of lines) {
    ctx.globalAlpha = LEVELS[level as 0]!;
    ctx.fillRect(x * c + c * 0.15, (y + 0.42) * c, len * c - c * 0.3, c * 0.16);
  }
  // A chip: a square with three pins a side.
  ctx.strokeStyle = ink.fg;
  ctx.lineWidth = Math.max(0.8, c * 0.08);
  for (const [x, y, level] of chips) {
    ctx.globalAlpha = LEVELS[level as 0]!;
    ctx.strokeRect((x + 0.25) * c, (y + 0.25) * c, c * 0.5, c * 0.5);
    for (let i = 0; i < 3; i++) {
      const o = (x + 0.33 + i * 0.17) * c;
      ctx.fillRect(o, (y + 0.1) * c, c * 0.06, c * 0.15);
      ctx.fillRect(o, (y + 0.75) * c, c * 0.06, c * 0.15);
    }
  }
  ctx.globalAlpha = 1;
}

/** Everything on the board, at its cells: the bugs, the snake, the bursts and pop-ups. */
function world(ctx: CanvasRenderingContext2D, ink: Ink, s: Snake, f: Fx, c: number, still: boolean) {
  board(ctx, ink, s, c);
  // The bugs: scuttling on the spot and wiggling, with a shadow, kept inside the board.
  const t = s.t;
  const bp = c / 7;
  // At the end the bugs scuttle out of the middle, where the result and Play again show (wider on a phone).
  const e = s.over ? Math.min(1, s.end / 0.35) : 0;
  // On the strip a cell more than Play again's half width, so a bug beside it is not half under it.
  const half = s.cols <= FEEL.phoneCols ? s.cols * 0.34 : s.cols * 0.14 + 1;
  const turn = turned(s);
  const aside = (bx: number) => {
    const off = ((((bx + turn) % s.cols) + s.cols) % s.cols) - s.cols / 2;
    if (!e || Math.abs(off) >= half) return 0;
    return ((off < 0 ? -half : half) - off) * e;
  };
  const bw = BUG_FRAMES[0]![0]!.length * bp;
  const bh = BUG_FRAMES[0]!.length * bp;
  // A cell on the turned board (the one on screen); the snake's cells there, for the end.
  const shown = (x: number) => (((x + turn) % s.cols) + s.cols) % s.cols;
  const clear = (x: number, y: number) =>
    s.body.every((p) => Math.abs(shown(p.x) - x) > 1.5 || Math.abs(p.y - y) > 1.5);
  // At the end each bug stays a cell inside the field (never cut by the wrap edge) and off the snake.
  const edge = c * e;
  s.bugs.forEach((b, i) => {
    const bob = Math.abs(Math.sin(t * 9 + i * 2)) * bp * 0.8;
    const sx = shown(b.x) + aside(b.x);
    let by = b.y;
    if (s.over)
      for (let d = 0; d < s.rows * 2; d++) {
        const y2 = b.y + (d % 2 ? -1 : 1) * Math.ceil(d / 2);
        if (y2 >= 1 && y2 <= s.rows - 2 && clear(sx, y2)) {
          by = b.y + (y2 - b.y) * e;
          break;
        }
      }
    const x = Math.max(edge, Math.min(s.cols * c - bw - edge, (sx + 0.5) * c - bw / 2)) - turn * c;
    const y = Math.max(bp + edge, Math.min(s.rows * c - bh - bp - edge, (by + 0.5) * c - bh / 2)) - bob;
    ctx.globalAlpha = ink.dark ? 0.2 : 0.14;
    ctx.fillStyle = ink.fg;
    ctx.beginPath();
    ctx.ellipse(x + bw / 2, y + bh + bob, bw * 0.4, bp, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(x + bw / 2, y + bh / 2);
    ctx.rotate(0.2 * Math.sin(t * 14 + i * 2));
    sprite(ctx, ink, BUG_FRAMES[(Math.floor(t * 8) + i) % 2]!, -bw / 2, -bh / 2, bp);
    ctx.restore();
  });

  // The snake, tail first so the head is on top: a bead of dots a cell, every second one in the accent colour.
  const p = still ? 1 : Math.max(0, Math.min(1, 1 - s.wait / s.every));
  const n = s.body.length;
  const px = c / 5;
  const at = s.body.map((b, i) => slide(i === n - 1 ? s.was : s.body[i + 1]!, b, p));
  for (let i = n - 1; i >= 1; i--) {
    const a = at[i]!;
    const band = i % 2 === 1;
    const map = s.bit ? (band ? BAND_GREY : BEAD_GREY) : band ? BAND : BEAD;
    // The tail end tapers.
    const k = i >= n - 2 ? 0.7 + 0.15 * (n - 1 - i) : 1;
    sprite(ctx, ink, map, (a.x + 0.5) * c - 2.5 * px * k, (a.y + 0.5) * c - 2.5 * px * k, px * k);
  }
  // The head, 1.6 cells long, turned the way it goes, with its tongue always out and flicking.
  const hd = at[0]!;
  ctx.save();
  ctx.translate((hd.x + 0.5) * c, (hd.y + 0.5) * c);
  ctx.rotate((s.dir * Math.PI) / 2);
  if (!s.bit) {
    const len = 2 + Math.round(1 + Math.sin(t * 14));
    ctx.fillStyle = ink.danger;
    for (let i = 0; i < len; i++) ctx.fillRect(4 * px + i * px * 0.8, -px * 0.25, px * 0.7, px * 0.5);
    const tip = 4 * px + len * px * 0.8;
    ctx.fillRect(tip, -px * 0.9, px * 0.6, px * 0.5);
    ctx.fillRect(tip, px * 0.4, px * 0.6, px * 0.5);
  }
  sprite(ctx, ink, s.bit ? HEAD_BIT_GREY : s.over ? HEAD_DONE : HEAD, -4 * px, -4.5 * px, px);
  ctx.restore();

  // Bursts and "+1" pop-ups in the full accent colour.
  ctx.save();
  ctx.scale(c, c);
  drawParticles(ctx, f.bits, 0.25);
  ctx.restore();
  font(ctx, ink.mono, Math.max(10, c * 1.3), 700);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink.accent;
  for (const pop of f.pops) {
    ctx.globalAlpha = Math.min(1, pop.life / 0.25);
    ctx.fillText('+1', pop.x * c, pop.y * c);
  }
  ctx.globalAlpha = 1;
}

/**
 * Cells the board is turned by at the end, so the head comes to rest left of the result and Play again in the
 * middle. The edges wrap, so a turned board is the same board.
 */
function turned(s: Snake) {
  if (!s.over) return 0;
  const target = Math.round(s.cols * 0.15);
  let d = (((target - s.body[0]!.x) % s.cols) + s.cols) % s.cols;
  if (d > s.cols / 2) d -= s.cols;
  const e = Math.min(1, s.end / 0.35);
  return d * (1 - (1 - e) * (1 - e));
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
  const bw = s.cols * c;
  const bh = s.rows * c;
  // A terminal window's title bar over the board, where there is room: three dots on the left.
  if (g.y >= 9) {
    ctx.globalAlpha = ink.dark ? 0.3 : 0.4;
    ctx.fillStyle = ink.border;
    ctx.fillRect(0, -8, bw, 8);
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = ink.muted;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(5 + i * 5, -4, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, bw, bh);
  ctx.clip();
  const ox = turned(s) * c;
  // A turned board shows its wrapped part on the other side too.
  for (const o of ox ? [ox - bw, ox, ox + bw] : [0]) {
    ctx.save();
    ctx.translate(o, 0);
    world(ctx, ink, s, f, c, still);
    ctx.restore();
  }
  ctx.restore();
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = ink.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, bw, bh);
  ctx.globalAlpha = 1;
  ctx.restore();
  // A bite flashes the field in the danger colour, briefly; never on a still frame (paused or over).
  if (f.flash > 0 && !still) {
    ctx.globalAlpha = 0.2 * (f.flash / FLASH);
    ctx.fillStyle = ink.danger;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
}
