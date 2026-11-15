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
import { FEEL, RUN, THINGS } from './config';
import { onFloor, type Run, type Thing } from './rules';
import {
  BUG_FRAMES,
  BYTE_FRAMES,
  DRONE_FRAMES,
  HIT_FRAME,
  IDLE_FRAMES,
  JUMP_FRAMES,
  POST_FRAMES,
  RUN_BOB,
  RUN_FRAMES,
  SLIDE_FRAMES
} from './sprites';

/** Units per pixel of every sprite. */
const PX = 1.5;
const HEART = ['.dd.dd.', 'ddddddd', 'ddddddd', '.ddddd.', '..ddd..', '...d...'];

/** Where the field is drawn: the floor line, Dot's place, and the zoom of the world (more on a tall phone field). */
export function layout({ w, h, top }: View) {
  const k = Math.max(1, Math.min(1.8, (h - top) / 96));
  // On a phone Dot stays near the left edge, clear of Play and the result line in the middle.
  const dotX = w < 400 ? 30 : Math.max(40, w * 0.15);
  // On a tall field the floor sits higher, with a deeper deck under it.
  return { k, floor: h - (k > 1.2 ? 22 : 13) * k, dotX, ahead: (w - dotX) / k + 24 };
}

/** The effects around the rules: bursts, dust, a shake, pop-ups. Draw-only; the rules never read them. */
export type Fx = {
  bits: Particle[];
  pops: { x: number; y: number; text: string; life: number }[];
  shake: Shake;
  /** Seconds left of a squash (landing, below 0 is a stretch: a jump). */
  squash: number;
  /** The run frame the last footfall puff was made on. */
  step: number;
};
export const fx = (): Fx => ({ bits: [], pops: [], shake: { time: 0, amp: 0 }, squash: 0, step: -1 });

/** Turns what happened in the rules' last step into effects. Particles live in world units, y upwards negated (down is +). */
export function react(f: Fx, r: Run, ink: Ink | null, dt: number) {
  stepParticles(f.bits, dt, 160);
  stepShake(f.shake, dt);
  f.squash = f.squash > 0 ? Math.max(0, f.squash - dt) : Math.min(0, f.squash + dt);
  for (const p of f.pops) {
    p.life -= dt;
    p.y -= 28 * dt;
  }
  f.pops = f.pops.filter((p) => p.life > 0);
  if (!ink) return;
  const dust = (n: number, spread: number) => {
    for (let i = 0; i < n; i++)
      f.bits.push({
        x: (i - n / 2) * 2,
        y: -1,
        vx: (i < n / 2 ? -1 : 1) * spread * (0.5 + Math.random() * 0.5) - r.speed * 0.4,
        vy: -12 - Math.random() * 14,
        life: 0.25,
        max: 0.25,
        colour: ink.muted
      });
  };
  for (const h of r.happened) {
    if (h.kind === 'land') {
      dust(6, 30);
      f.squash = 0.12;
    } else if (h.kind === 'jump') {
      dust(3, 14);
      f.squash = -0.1;
    } else if (h.kind === 'hit') {
      burst(f.bits, h.x, -h.y, ink.danger, { n: 8, speed: 70, life: 0.5 });
      shake(f.shake, 2, 0.2);
    } else if (h.kind === 'byte') {
      burst(f.bits, h.x, -h.y, ink.accent, { n: 8, speed: 50, life: 0.4 });
      // Pop-ups close together stack upwards instead of on top of each other.
      const near = f.pops.filter((p) => Math.abs(p.x - h.x) < 30).map((p) => p.y - 11);
      f.pops.push({ x: h.x, y: Math.min(-h.y - 8, ...near), text: `+${FEEL.byte}`, life: 0.7 });
    }
  }
  // A small puff at each footfall.
  const frame = runFrame(r);
  if (onFloor(r) && !r.slide && (frame === 0 || frame === 3) && frame !== f.step && r.t > 0) dust(2, 6);
  // In a slide, a stream of floor dust.
  if (r.slide && Math.random() < 0.5) dust(1, 10);
  f.step = frame;
}

const runFrame = (r: Run) => Math.floor(r.dist / (FEEL.speed / 12)) % 6;

// Each sprite with its glow is drawn once to a small canvas per page colours, zoom and dot size, then copied.
let cacheInk: Ink | null = null;
let cacheRes = 0;
const cache = new Map<PixelMap, Map<number, HTMLCanvasElement>>();
/** Draws a pixel map as glowing round dots, `px` units each, with its top left at (x, y). */
export function sprite(ctx: CanvasRenderingContext2D, ink: Ink, map: PixelMap, x: number, y: number, px = PX) {
  // The scale, also when turned (the snake's head): a turned transform has a near 0.
  const m = ctx.getTransform();
  const res = Math.hypot(m.a, m.b);
  if (cacheInk !== ink || cacheRes !== res) {
    cache.clear();
    cacheInk = ink;
    cacheRes = res;
  }
  // On a dark page the dots glow like a tube; on paper a glow only blurs them.
  const glow = ink.dark ? px * 1.5 : 0;
  const pad = glow * 2 + 1;
  const w = (map[0]?.length ?? 0) * px;
  const h = map.length * px;
  let sized = cache.get(map);
  if (!sized) cache.set(map, (sized = new Map()));
  let c = sized.get(px);
  if (!c && typeof document !== 'undefined') {
    c = document.createElement('canvas');
    c.width = Math.ceil((w + pad * 2) * res);
    c.height = Math.ceil((h + pad * 2) * res);
    const cc = c.getContext('2d');
    if (cc) {
      cc.scale(res, res);
      const colours = { f: ink.fg, m: ink.muted, a: ink.accent, e: ink.bg, d: ink.danger };
      drawPixels(cc, map, colours, pad, pad, { size: px, round: true, glow });
    }
    sized.set(px, c);
  }
  if (c) ctx.drawImage(c, x - pad, y - pad, w + pad * 2, h + pad * 2);
}

/** A number from 0 to 1 for an index, the same every frame: the skyline and the poles do not flicker. */
const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The three layers behind the floor: far towers (0.2x), mid poles and cables (0.5x), the floor itself (1x). */
function backdrop(ctx: CanvasRenderingContext2D, ink: Ink, r: Run, w: number, floor: number, k: number) {
  const d = r.dist * k;
  ctx.save();
  // The sky: a dot-matrix moon, high on the right, and slow clouds of dots (0.1x).
  const mx = w * 0.82;
  const my = floor - 82 * k;
  ctx.globalAlpha = ink.dark ? 0.12 : 0.18;
  ctx.fillStyle = ink.fg;
  ctx.beginPath();
  ctx.arc(mx, my, 16 * k, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = ink.dark ? 0.75 : 0.55;
  for (let y = -10; y <= 10; y += 2.5)
    for (let x = -10; x <= 10; x += 2.5)
      if (x * x + y * y <= 100 && (x + 4) * (x + 4) + (y - 2) * (y - 2) > 30)
        ctx.fillRect(mx + x * k, my + y * k, 1.4 * k, 1.4 * k);
  const cloudShift = d * 0.1;
  const cw = 150 * k;
  ctx.globalAlpha = ink.dark ? 0.22 : 0.3;
  ctx.fillStyle = ink.muted;
  for (let i = Math.floor(cloudShift / cw) - 1; i * cw - cloudShift < w + cw; i++) {
    const cx = i * cw - cloudShift + hash(i + 90) * 60 * k;
    const cy = floor - (60 + hash(i + 91) * 26) * k;
    for (let y = 0; y < 3; y++)
      for (let x = -4 + y * 1.5; x < 5 - y * 1.5 + hash(i + y) * 3; x++)
        ctx.fillRect(cx + x * 3 * k, cy - y * 3 * k, 1.6 * k, 1.6 * k);
  }
  ctx.restore();
  // Far: a row of towers with lit windows, faint; a few windows lit in the accent colour.
  const far = d * 0.2;
  const tw = 30 * k;
  ctx.save();
  for (let i = Math.floor(far / tw) - 1; i * tw - far < w + tw; i++) {
    const x = i * tw - far;
    const th = (16 + hash(i) * 38) * k;
    const bw = (12 + hash(i + 50) * 14) * k;
    ctx.globalAlpha = ink.dark ? 0.45 : 0.55;
    ctx.fillStyle = ink.border;
    ctx.fillRect(x, floor - th, bw, th);
    ctx.globalAlpha = ink.dark ? 0.35 : 0.45;
    ctx.fillStyle = ink.muted;
    for (let wy = floor - th + 4 * k; wy < floor - 4 * k; wy += 5 * k)
      for (let wx = x + 3 * k; wx < x + bw - 2 * k; wx += 4 * k)
        if (hash(i * 31 + wx * 0.37 + wy * 0.11) > 0.62) {
          const lit = hash(i * 7 + wx * 0.21 + wy * 0.43) > 0.86;
          ctx.fillStyle = lit ? ink.accent : ink.muted;
          ctx.globalAlpha = lit ? (ink.dark ? 0.8 : 0.9) : ink.dark ? 0.35 : 0.45;
          ctx.fillRect(wx, wy, 1.4 * k, 1.4 * k);
        }
    // A roof edge and an antenna on the taller towers, so they read as buildings, not boxes.
    ctx.globalAlpha = ink.dark ? 0.6 : 0.7;
    ctx.fillStyle = ink.border;
    ctx.fillRect(x - 1 * k, floor - th - 1.5 * k, bw + 2 * k, 1.5 * k);
    if (th > 38 * k) ctx.fillRect(x + bw / 2, floor - th - 9 * k, 1 * k, 8 * k);
  }
  // Mid: poles carrying a sagging cable, with a lamp on each.
  const mid = d * 0.5;
  const gap = 96 * k;
  const ph = 46 * k;
  ctx.globalAlpha = ink.dark ? 0.5 : 0.6;
  ctx.strokeStyle = ink.muted;
  ctx.lineWidth = 1;
  for (let i = Math.floor(mid / gap) - 1; i * gap - mid < w + gap; i++) {
    const x = i * gap - mid + hash(i + 7) * 10 * k;
    const nx = (i + 1) * gap - mid + hash(i + 8) * 10 * k;
    ctx.beginPath();
    ctx.moveTo(x, floor);
    ctx.lineTo(x, floor - ph);
    ctx.moveTo(x - 5 * k, floor - ph + 3 * k);
    ctx.lineTo(x + 5 * k, floor - ph + 3 * k);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 4 * k, floor - ph + 3 * k);
    ctx.quadraticCurveTo((x + nx) / 2, floor - ph + 14 * k, nx - 4 * k, floor - ph + 3 * k);
    ctx.stroke();
    ctx.fillStyle = ink.accent;
    ctx.globalAlpha = (ink.dark ? 0.7 : 0.8) * (0.6 + 0.4 * Math.sin(r.t * 3 + i));
    ctx.fillRect(x - 1 * k, floor - ph - 2 * k, 2 * k, 2 * k);
    ctx.globalAlpha = ink.dark ? 0.5 : 0.6;
  }
  ctx.restore();
  // Near: the floor line, a dotted deck under it and ticks, moving with Dot.
  ctx.fillStyle = ink.fg;
  ctx.fillRect(0, floor, w, 1.2 * k);
  ctx.save();
  ctx.fillStyle = ink.muted;
  const tick = 24 * k;
  for (let x = -(d % tick); x < w; x += tick) {
    ctx.globalAlpha = 0.8;
    ctx.fillRect(x, floor + 2.5 * k, 6 * k, 1 * k);
    ctx.globalAlpha = 0.4;
    for (let j = 1; j < 4; j++) ctx.fillRect(x + 12 * k - j * 2 * k, floor + (3 + j * 2.6) * k, 1 * k, 1 * k);
  }
  ctx.restore();
}

function thing(ctx: CanvasRenderingContext2D, ink: Ink, th: Thing, t: number) {
  const size = THINGS[th.kind];
  const frames = { bug: BUG_FRAMES, post: POST_FRAMES, drone: DRONE_FRAMES, byte: BYTE_FRAMES }[th.kind];
  const fps = { bug: 7, post: 2.5, drone: 16, byte: 5 }[th.kind];
  const map = frames[Math.floor(th.t * fps) % 2]!;
  const mw = map[0]!.length * PX;
  const mh = map.length * PX;
  const bob =
    th.kind === 'drone' ? Math.sin(t * 5 + th.x * 0.05) * 1.5 : th.kind === 'byte' ? Math.sin(t * 4 + th.x * 0.1) : 0;
  // A shadow on the floor, smaller the higher the thing is.
  if (!th.hit) groundShadow(ctx, th.x, 0.5, Math.max(4, size.w * (1 - th.y / 60)), ink.fg, ink.dark ? 0.18 : 0.14);
  ctx.save();
  if (th.hit) {
    // A knocked hazard tumbles up and away, fading.
    ctx.globalAlpha = Math.max(0, 1 - th.t / 0.6);
    ctx.translate(th.x + th.t * 60, -th.y - mh / 2 - th.t * 50 + th.t * th.t * 90);
    ctx.rotate(th.t * 9);
    sprite(ctx, ink, map, -mw / 2, -mh / 2);
  } else sprite(ctx, ink, map, th.x - mw / 2, -th.y - mh - bob);
  ctx.restore();
}

/** Dot, with the scarf's tail streaming behind, a shadow, and squash and stretch. */
function dot(ctx: CanvasRenderingContext2D, ink: Ink, r: Run, f: Fx, still: boolean) {
  const air = !onFloor(r);
  let map: PixelMap;
  let bob = 0;
  if (r.over || r.hurt > 0) map = HIT_FRAME;
  else if (still && r.t === 0) map = IDLE_FRAMES[0]!;
  else if (r.slide) map = SLIDE_FRAMES[Math.floor(r.t * 10) % 2]!;
  else if (air) map = JUMP_FRAMES[r.vy > 0 ? 0 : 1]!;
  else {
    const i = runFrame(r);
    map = RUN_FRAMES[i]!;
    bob = RUN_BOB[i]! * PX;
  }
  const w = map[0]!.length * PX;
  const h = map.length * PX;
  groundShadow(ctx, r.slide ? 3 : 0, 0.5, Math.max(6, 18 * (1 - r.y / 70)), ink.fg, ink.dark ? 0.25 : 0.2);
  // Blinks while it cannot be hurt.
  if (r.safe > 0 && r.hurt <= 0 && Math.floor(r.safe * 12) % 2 === 0 && !r.over) return;
  ctx.save();
  ctx.translate(0, -r.y);
  const s = f.squash > 0 ? 1 - (f.squash / 0.12) * 0.2 : f.squash < 0 ? 1 + (-f.squash / 0.1) * 0.15 : 1;
  ctx.scale(1 / Math.sqrt(s), s);
  const left = r.slide ? -w / 2 + 3 : -w / 2;
  const top = -h + bob;
  // The scarf's tail: dots from the knot at the back of the neck, waving, and blown up while falling.
  const knotY = top + 8.5 * PX;
  const lift = air ? Math.max(-1, Math.min(1, -r.vy / 300)) : 0;
  ctx.fillStyle = ink.accent;
  if (ink.dark) {
    ctx.shadowColor = ink.accent;
    ctx.shadowBlur = 2;
  }
  for (let i = 1; i <= 6; i++) {
    const x = left + 2 * PX - i * PX * 1.1;
    const y = knotY + Math.sin(r.t * 16 - i * 0.9) * i * 0.35 - lift * i * 0.9 + (still && r.t === 0 ? i * 0.6 : 0);
    ctx.beginPath();
    ctx.arc(x, y, PX * (0.5 - i * 0.03), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  sprite(ctx, ink, map, left, top);
  ctx.restore();
}

/** Speed lines once the run is fast, streaking past. */
function speedLines(ctx: CanvasRenderingContext2D, ink: Ink, r: Run, w: number, floor: number, k: number) {
  const fast = (r.speed - 150) / (FEEL.top - 150);
  if (fast <= 0) return;
  ctx.save();
  ctx.fillStyle = ink.muted;
  ctx.globalAlpha = Math.min(0.5, fast * 0.6);
  for (let i = 0; i < 6; i++) {
    const y = floor - (8 + hash(i) * 60) * k;
    const len = (20 + hash(i + 3) * 30) * k;
    const x = w - ((r.t * (500 + hash(i + 9) * 300) + hash(i + 5) * w) % (w + len));
    ctx.fillRect(x, y, len, 0.8);
  }
  ctx.restore();
}

/** Paints one frame. `still` is true while the game is not running (before the first step, paused, over). */
export function paint(ctx: CanvasRenderingContext2D, ink: Ink, r: Run, f: Fx, view: View, still: boolean) {
  const { w, h, top } = view;
  const { k, floor, dotX } = layout(view);
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, w, h);
  const sh = still ? { x: 0, y: 0 } : shakeOffset(f.shake);
  ctx.save();
  ctx.translate(sh.x, sh.y);
  // A few still pixels in the sky, twinkling.
  ctx.fillStyle = ink.muted;
  for (let i = 0; i < 16; i++) {
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(r.t * 2 + i * 1.7);
    ctx.fillRect(hash(i + 40) * w, top + hash(i + 60) * (floor - top) * 0.55, 1, 1);
  }
  ctx.globalAlpha = 1;
  backdrop(ctx, ink, r, w, floor, k);
  speedLines(ctx, ink, r, w, floor, k);
  ctx.save();
  ctx.translate(dotX, floor);
  ctx.scale(k, k);
  for (const th of r.things) thing(ctx, ink, th, r.t);
  // Before the first step: a byte, a bug and a drone wait ahead, right of Play, so the picture says what to do.
  if (still && r.t === 0) {
    const end = (w - dotX) / k;
    thing(ctx, ink, { kind: 'byte', x: end - 108, y: 34, t: 0, hit: false }, 0);
    thing(ctx, ink, { kind: 'bug', x: end - 76, y: 0, t: 0, hit: false }, 0);
    thing(ctx, ink, { kind: 'drone', x: end - 30, y: THINGS.drone.y, t: 0, hit: false }, 0);
  }
  dot(ctx, ink, r, f, still);
  drawParticles(ctx, f.bits, 1.6);
  font(ctx, ink.mono, 8, 700);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink.accent;
  for (const p of f.pops) {
    ctx.globalAlpha = Math.min(1, p.life / 0.3);
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.restore();
  // A hit flashes the field in the danger colour.
  if (r.hurt > 0) {
    ctx.save();
    ctx.globalAlpha = 0.16 * (r.hurt / FEEL.hurt);
    ctx.fillStyle = ink.danger;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  // Hearts, top left under the scoreboard's line: full while left, faint once lost.
  for (let i = 0; i < RUN.lives; i++) {
    ctx.save();
    if (i >= r.lives) ctx.globalAlpha = 0.25;
    drawPixels(ctx, HEART, { d: i < r.lives ? ink.danger : ink.muted }, 8 + i * 13, top + 2, { size: 1.5 });
    ctx.restore();
  }
}
