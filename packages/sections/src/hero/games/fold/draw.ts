import { font, type Ink, type View } from '../canvas';
import { drawParticles, groundShadow, type Particle } from '../pixels';
import { ceil, floor, FOLD, planeX, type Flight, type Thing } from './rules';

/** Effects that are not rules: particles, pop-ups, the flight trail, speed lines, the shake and flash. */
export type Fx = {
  particles: Particle[];
  texts: { x: number; y: number; life: number; text: string }[];
  /** Past places of the plane: `at` is the page scroll then, so the trail moves with the page. */
  trail: { at: number; y: number }[];
  lines: { x: number; y: number; len: number }[];
  flash: number;
  shake: { x: number; y: number };
  clock: number;
  /** The sheet has finished folding (its puff is shown once). */
  folded: boolean;
  /** Hazards just hit: they burst and fade out in a moment, then are gone. */
  popped: { t: Thing; life: number }[];
};

/** Seconds a hit hazard takes to burst and fade. */
export const POP = 0.35;

export const newFx = (): Fx => ({
  particles: [],
  texts: [],
  trail: [],
  lines: [],
  flash: 0,
  shake: { x: 0, y: 0 },
  clock: 0,
  folded: false,
  popped: []
});

/** A steady pseudo-random number from whole numbers, so the page's printed text stays put as it scrolls. */
const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The page scroll in canvas units. */
export const scrollOf = (f: Flight) => f.dist * f.k;

/** Diagonal hatching inside the current path, like pen shading. */
function hatch(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, gap: number) {
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  for (let d = -h; d < w; d += gap) {
    ctx.moveTo(x + d, y + h);
    ctx.lineTo(x + d + h, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** The printed page: body text at 0.2x, column rules and faint headlines and photos at 0.5x. */
function page(ctx: CanvasRenderingContext2D, ink: Ink, f: Flight, { w, h }: View) {
  const scroll = scrollOf(f);
  const top = ceil(f) - 15 * f.k;
  const bottom = floor(f) + 11 * f.k;
  // Body text: grey lines in columns, each paragraph ending short.
  const col = 54 * f.k;
  const line = 4.6 * f.k;
  const far = scroll * 0.2;
  ctx.fillStyle = ink.fg;
  ctx.globalAlpha = ink.dark ? 0.13 : 0.1;
  for (let c = Math.floor(far / col); c * col - far < w; c++) {
    const x = c * col - far;
    for (let r = 0, y = top + 4 * f.k; y < bottom - line; r++, y += line) {
      const end = hash(c, Math.floor(r / 6)) * 6 > 5 - (r % 6) ? 0.55 : 1;
      if (hash(c, r + 99) > 0.93) continue;
      ctx.fillRect(x + 3 * f.k, y, (col - 9 * f.k) * end, 1.3 * f.k);
    }
  }
  // Column rules and, here and there, a faint headline.
  const span = 120 * f.k;
  const mid = scroll * 0.5;
  for (let c = Math.floor(mid / span); c * span - mid < w + span; c++) {
    const x = c * span - mid;
    ctx.globalAlpha = ink.dark ? 0.35 : 0.28;
    ctx.fillRect(x, top, 0.7, bottom - top);
    const r = hash(c, 5);
    ctx.globalAlpha = ink.dark ? 0.12 : 0.09;
    if (r < 0.35) {
      // A headline: two heavy bars.
      const y = top + (4 + hash(c, 6) * 30) * f.k;
      ctx.fillRect(x + 8 * f.k, y, span * 0.75, 5 * f.k);
      ctx.fillRect(x + 8 * f.k, y + 8 * f.k, span * 0.5, 5 * f.k);
    }
  }
  ctx.globalAlpha = 1;
  // The page's rules: a double rule along the top and along the fold at the bottom.
  ctx.fillStyle = ink.fg;
  ctx.fillRect(0, top - 3, w, 1.2);
  ctx.fillRect(0, top - 0.8, w, 0.5);
  ctx.fillRect(0, bottom, w, 0.5);
  ctx.fillRect(0, bottom + 1.8, w, 1.2);
  // Under the fold: a faint band of the next page.
  ctx.globalAlpha = 0.05;
  ctx.fillRect(0, bottom + 3, w, h - bottom);
  ctx.globalAlpha = 1;
}

/** An ink blot: a round, slightly soft drop with drips running down and a few specks. */
function blot(ctx: CanvasRenderingContext2D, ink: Ink, t: Thing, frame: number) {
  ctx.fillStyle = ink.fg;
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const r = t.r * (0.95 + 0.05 * Math.sin(a * 3 + t.seed * 20 + frame * 0.5));
    const x = t.x + Math.cos(a) * r;
    const y = t.y + Math.sin(a) * r;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.fill();
  // Drips: ink running down from the lower edge, each ending in a round drop.
  for (let i = 0; i < 3; i++) {
    const x = t.x + (i - 1) * t.r * 0.5 + (hash(i, t.seed) - 0.5) * t.r * 0.2;
    const len = t.r * (0.35 + hash(t.seed, i + 3) * 0.55) + (frame && i === 1 ? t.r * 0.08 : 0);
    const wd = t.r * (0.16 - i * 0.02 + (i === 1 ? 0.04 : 0));
    const y0 = t.y + Math.sqrt(Math.max(0, t.r * t.r - (x - t.x) ** 2)) * 0.9;
    ctx.fillRect(x - wd / 2, y0 - t.r * 0.1, wd, len);
    ctx.beginPath();
    ctx.arc(x, y0 + len, wd * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI * (0.2 + i * 0.3) + t.seed;
    const d = t.r * (1.3 + hash(i, t.seed * 100) * 0.3);
    ctx.beginPath();
    ctx.arc(t.x + Math.cos(a) * d, t.y + Math.sin(a) * d, t.r * (0.07 + hash(t.seed, i) * 0.07), 0, Math.PI * 2);
    ctx.fill();
  }
  // A shine of paper showing through.
  ctx.fillStyle = ink.bg;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(t.x - t.r * 0.35, t.y - t.r * 0.35, t.r * 0.18, t.r * 0.1, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** A rubber stamp: a tilted double-edged square in the page's ink, with a star. Only clips are accent. */
function stamp(ctx: CanvasRenderingContext2D, ink: Ink, t: Thing, frame: number) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate((t.seed - 0.5) * 0.8 + (frame ? 0.05 : -0.05));
  const s = t.r;
  ctx.fillStyle = ink.bg;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(-s, -s, 2 * s, 2 * s);
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = ink.fg;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-s, -s, 2 * s, 2 * s);
  ctx.lineWidth = 0.7;
  ctx.strokeRect(-s * 0.78, -s * 0.78, s * 1.56, s * 1.56);
  ctx.fillStyle = ink.fg;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? s * 0.22 : s * 0.52;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  // A worn edge: a few gaps of paper in the ink.
  ctx.fillStyle = ink.bg;
  for (let i = 0; i < 3; i++) ctx.fillRect(-s + hash(i, t.seed) * 2 * s, -s - 1, 1.5, 2.4);
  ctx.restore();
}

/** A headline block cut from another page: heavy bars, body lines and a hatched shadow. */
function head(ctx: CanvasRenderingContext2D, ink: Ink, t: Thing, k: number) {
  ctx.fillStyle = ink.fg;
  ctx.strokeStyle = ink.fg;
  // The hatched shadow on its right.
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.rect(t.x + t.w, t.y + 3 * k, 3 * k, t.h - 3 * k);
  hatch(ctx, t.x + t.w, t.y, 3 * k, t.h, 1.6 * k);
  ctx.fillStyle = ink.surface;
  ctx.fillRect(t.x, t.y, t.w, t.h);
  ctx.lineWidth = 1;
  ctx.strokeRect(t.x + 0.5, t.y + 0.5, t.w - 1, t.h - 1);
  ctx.fillStyle = ink.fg;
  const pad = 3 * k;
  let y = t.y + pad;
  for (let i = 0; i < 2 && y + 4 * k < t.y + t.h - pad; i++, y += 6 * k)
    ctx.fillRect(t.x + pad, y, (t.w - 2 * pad) * (i ? 0.7 : 1), 4 * k);
  ctx.globalAlpha = 0.4;
  for (y += 1.5 * k; y + k < t.y + t.h - pad; y += 3 * k) ctx.fillRect(t.x + pad, y, t.w - 2 * pad, 0.9 * k);
  ctx.globalAlpha = 1;
}

/** A paper clip, bobbing. */
function clip(ctx: CanvasRenderingContext2D, ink: Ink, t: Thing, frame: number) {
  ctx.save();
  ctx.translate(t.x, t.y + (frame ? -1 : 1));
  ctx.rotate(0.6);
  const r = t.r;
  ctx.strokeStyle = ink.accent;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(r * 0.35, -r * 0.6);
  ctx.lineTo(r * 0.35, r * 0.9);
  ctx.arc(0, r * 0.9, r * 0.35, 0, Math.PI);
  ctx.lineTo(-r * 0.35, -r * 1.1);
  ctx.arc(0.05 * r, -r * 1.1, r * 0.4, Math.PI, 0);
  ctx.lineTo(r * 0.45, r * 1.2);
  ctx.stroke();
  ctx.restore();
}

/** The plane's corners: nose, top wing tip, crease end, keel. The sheet folds from a square to this. */
type Quad = [number, number][];
const SHEET: Quad = [
  [9, -9],
  [-9, -9],
  [-9, 9],
  [9, 9]
];
const HALF: Quad = [
  [11, -1],
  [-9, -9],
  [-9, 4],
  [0, 9]
];
const PLANE_SHAPE: Quad = [
  [13, 0],
  [-11, -7],
  [-8, 0.5],
  [-10, 5]
];
const mix = (a: Quad, b: Quad, t: number): Quad =>
  a.map(([x, y], i) => [x + (b[i]![0] - x) * t, y + (b[i]![1] - y) * t]);
const ease = (t: number) => t * t * (3 - 2 * t);

/** The plane's size: drawn 12 shape units tall, so 2 makes it 24 canvas units tall at k = 1. */
export const PLANE_SIZE = 2;

/** The plane at (x, y), `s` canvas units a shape unit, `fold` from 0 (a flat sheet) to 1 (folded), tilted by `tilt`. */
export function plane(
  ctx: CanvasRenderingContext2D,
  ink: Ink,
  x: number,
  y: number,
  s: number,
  tilt: number,
  fold = 1
) {
  const q = fold < 0.5 ? mix(SHEET, HALF, ease(fold * 2)) : mix(HALF, PLANE_SHAPE, ease(fold * 2 - 1));
  const [n, tip, crease, keel] = q as [[number, number], [number, number], [number, number], [number, number]];
  // Ink lines about 1.4 canvas units wide at any size, never thinner than a hairline.
  const line = Math.max(0.6, Math.min(1.4, s * 0.8)) / s;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt + (1 - fold) * 0.5);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink.fg;
  ctx.lineWidth = line;
  // The keel underneath, shaded with hatching.
  ctx.fillStyle = ink.surface;
  ctx.beginPath();
  ctx.moveTo(...n);
  ctx.lineTo(...crease);
  ctx.lineTo(...keel);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = line * 0.5;
  hatch(ctx, -12, -10, 26, 20, 1.3);
  ctx.lineWidth = line;
  ctx.beginPath();
  ctx.moveTo(...n);
  ctx.lineTo(...crease);
  ctx.lineTo(...keel);
  ctx.closePath();
  ctx.stroke();
  // The wing on top, plain paper.
  ctx.fillStyle = ink.surface;
  ctx.beginPath();
  ctx.moveTo(...n);
  ctx.lineTo(...tip);
  ctx.lineTo(...crease);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // The fold along the wing.
  ctx.lineWidth = line * 0.5;
  ctx.beginPath();
  ctx.moveTo(n[0] - 2, n[1] - 0.6);
  ctx.lineTo((tip[0] + crease[0]) / 2, (tip[1] + crease[1]) / 2);
  ctx.stroke();
  ctx.restore();
}

/** The crashed plane: a crumpled ball of paper, its creases inked, lying tilted where it fell. */
function crumple(ctx: CanvasRenderingContext2D, ink: Ink, x: number, y: number, s: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const r = (i % 2 ? 5.2 : 7) * (0.9 + hash(i, 3) * 0.2);
    pts.push([Math.cos(a) * r * 1.15, Math.sin(a) * r]);
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.4);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink.fg;
  ctx.lineWidth = 1.4 / s;
  ctx.fillStyle = ink.surface;
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.fill();
  // The shaded underside, hatched like the keel was: the lower half of the ball only.
  ctx.save();
  ctx.beginPath();
  ctx.rect(-10, 1, 20, 9);
  ctx.clip();
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.lineWidth = 0.7 / s;
  hatch(ctx, -10, 1, 20, 9, 1.3);
  ctx.restore();
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.stroke();
  // Creases: lines from the inner corners to the middle, broken and uneven.
  ctx.lineWidth = 0.8 / s;
  ctx.beginPath();
  for (let i = 1; i < pts.length; i += 2) {
    const [px, py] = pts[i]!;
    ctx.moveTo(px * 0.95, py * 0.95);
    ctx.lineTo(px * 0.3 + hash(i, 9) * 1.5, py * 0.3 - hash(9, i) * 1.5);
  }
  ctx.moveTo(-3, -1);
  ctx.lineTo(1, -3);
  ctx.lineTo(3, 1);
  ctx.stroke();
  // A wing tip still sticking out.
  ctx.fillStyle = ink.surface;
  ctx.lineWidth = 1.4 / s;
  ctx.beginPath();
  ctx.moveTo(6, -3);
  ctx.lineTo(12, -6);
  ctx.lineTo(7.5, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** A small paper clip for the count of clips picked up. */
function clipMark(ctx: CanvasRenderingContext2D, ink: Ink, x: number, y: number, r: number) {
  clip(ctx, ink, { kind: 'clip', x, y, r, w: 0, h: 0, hit: false, seed: 0 }, 0);
}

export function paint(ctx: CanvasRenderingContext2D, ink: Ink, f: Flight, fx: Fx, view: View) {
  const { w, h } = view;
  const k = f.k;
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(fx.shake.x, fx.shake.y);
  page(ctx, ink, f, view);
  const frame = Math.floor(fx.clock * 4) % 2;

  // Speed lines across the page.
  ctx.fillStyle = ink.fg;
  ctx.globalAlpha = 0.25;
  for (const l of fx.lines) ctx.fillRect(l.x, l.y, l.len, 0.6);
  ctx.globalAlpha = 1;

  // The things, each with a soft shadow on the page. At the end none shows under the result and Play again in the
  // middle (half a phone field, a fifth of the strip).
  const mid = w * (h / w > 0.5 ? 0.24 : 0.1);
  for (const t of f.things) {
    if (f.over && t.kind !== 'head' && Math.abs(t.x - w / 2) < mid + t.r / 2) continue;
    if (t.kind !== 'head') groundShadow(ctx, t.x + 2 * k, t.y + t.r + 2 * k, t.r * 1.6, ink.fg, 0.12);
    if (t.kind === 'blot') blot(ctx, ink, t, frame);
    else if (t.kind === 'stamp') stamp(ctx, ink, t, frame);
    else if (t.kind === 'head') head(ctx, ink, t, k);
    else clip(ctx, ink, t, frame);
  }
  // A hazard just hit grows a little and fades, so the hit reads, then it is gone.
  for (const { t, life } of fx.popped) {
    const p = life / POP;
    ctx.save();
    ctx.globalAlpha = p;
    const cx = t.kind === 'head' ? t.x + t.w / 2 : t.x;
    const cy = t.kind === 'head' ? t.y + t.h / 2 : t.y;
    ctx.translate(cx, cy);
    ctx.scale(1 + (1 - p) * 0.4, 1 + (1 - p) * 0.4);
    ctx.translate(-cx, -cy);
    if (t.kind === 'blot') blot(ctx, ink, t, frame);
    else if (t.kind === 'stamp') stamp(ctx, ink, t, frame);
    else head(ctx, ink, t, k);
    ctx.restore();
  }

  // The flight trail: a dashed pencil line behind the plane, moving with the page.
  const px = planeX(f);
  const scroll = scrollOf(f);
  if (fx.trail.length > 1) {
    ctx.strokeStyle = ink.muted;
    ctx.lineWidth = 0.9;
    ctx.setLineDash([3 * k, 3 * k]);
    ctx.beginPath();
    fx.trail.forEach((p, i) => {
      const x = px - 20 * k - (scroll - p.at);
      if (i) ctx.lineTo(x, p.y);
      else ctx.moveTo(x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // The plane's shadow on the page, smaller the higher it flies.
  const low = (f.y - ceil(f)) / Math.max(1, floor(f) - ceil(f));
  groundShadow(ctx, px - 2 * k, floor(f) + 5 * k, (10 + low * 14) * k, ink.fg, 0.08 + low * 0.14);

  // The plane: it blinks faint while safe after a hit; it folds from a sheet at the start; a crash crumples it.
  const s = PLANE_SIZE * k;
  // The crash tumbles back a little, out from under the result in the middle.
  if (f.over) crumple(ctx, ink, Math.max(20 * k, px - w * 0.1), Math.min(f.y, floor(f) + 2 * k), s);
  else {
    const fold = Math.min(1, f.time / FOLD.fold);
    const tilt = Math.max(-0.6, Math.min(0.6, f.vy / (90 * k)));
    ctx.globalAlpha = f.safe > 0 && Math.floor(fx.clock * 12) % 2 ? 0.3 : 1;
    plane(ctx, ink, px, f.y, s, tilt, fold);
    ctx.globalAlpha = 1;
  }

  drawParticles(ctx, fx.particles, 1.8 * k);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of fx.texts) {
    const t = 1 - p.life / 0.7;
    ctx.globalAlpha = Math.min(1, p.life / 0.2);
    font(ctx, ink.display, (10 + (t < 0.15 ? t * 20 : 3)) * k, 700);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = ink.bg;
    ctx.strokeText(p.text, p.x, p.y - t * 12 * k);
    ctx.fillStyle = ink.accent;
    ctx.fillText(p.text, p.x, p.y - t * 12 * k);
  }
  ctx.globalAlpha = 1;

  ctx.restore();

  // Planes left in the top left corner; clips picked up in the top right. The score is the columns flown.
  const hud = 11 * k;
  for (let i = 0; i < f.lives; i++) plane(ctx, ink, (12 + i * 16) * k, hud, 0.55 * k, 0);
  font(ctx, ink.mono, 10 * k, 700);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink.fg;
  ctx.fillText(`×${f.clips}`, w - 8 * k, hud);
  clipMark(ctx, ink, w - 8 * k - ctx.measureText(`×${f.clips}`).width - 7 * k, hud, 4.5 * k);

  if (fx.flash > 0) {
    ctx.globalAlpha = (fx.flash / 0.25) * 0.16;
    ctx.fillStyle = ink.danger;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
}
