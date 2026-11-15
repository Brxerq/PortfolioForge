/**
 * Shared drawing for the canvas games: pixel-map sprites, particles and screen shake. Colours always come in as
 * arguments (the page's tokens, from canvas.ts `Ink`), never as raw values here.
 */

/** A pixel map: one string per row, all rows the same length. Each letter is a key of the colours given; any other letter (such as '.') is empty. */
export type PixelMap = readonly string[];

/** True when every row of `map` has the same length and every letter is '.' or one of `letters`. */
export const mapOk = (map: PixelMap, letters: string) =>
  map.length > 0 &&
  map.every((row) => row.length === map[0]!.length && [...row].every((ch) => ch === '.' || letters.includes(ch)));

/** A map's size in units at `size` units per pixel. */
export const mapSize = (map: PixelMap, size: number) => ({ w: (map[0]?.length ?? 0) * size, h: map.length * size });

export type PixelLook = {
  /** Units per pixel. */
  size: number;
  /** Round dots (a dot-matrix look) instead of square pixels. */
  round?: boolean;
  /** A soft glow around each dot, in units of blur. */
  glow?: number;
  /** Mirrored left to right (a sprite that faces the other way). */
  flip?: boolean;
};

/** Draws `map` with its top left at (x, y). */
export function drawPixels(
  ctx: CanvasRenderingContext2D,
  map: PixelMap,
  colours: Record<string, string>,
  x: number,
  y: number,
  { size, round = false, glow = 0, flip = false }: PixelLook
) {
  const w = map[0]?.length ?? 0;
  ctx.save();
  ctx.shadowBlur = glow;
  map.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const colour = colours[row[c]!];
      if (!colour) continue;
      const px = x + (flip ? w - 1 - c : c) * size;
      const py = y + r * size;
      ctx.fillStyle = colour;
      if (glow) ctx.shadowColor = colour;
      if (round) {
        ctx.beginPath();
        ctx.arc(px + size / 2, py + size / 2, size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(px, py, size, size);
    }
  });
  ctx.restore();
}

/** A soft oval shadow on the ground under a sprite, centred on x, `w` units wide. */
export function groundShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  colour: string,
  alpha = 0.25
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, Math.max(1, w / 8), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One particle of a burst, a dust puff or a trail. `life` counts down to 0 from `max`, in seconds. */
export type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; colour: string };

/** Adds `n` particles flying out from (x, y) in every direction. */
export function burst(
  list: Particle[],
  x: number,
  y: number,
  colour: string,
  {
    n = 8,
    speed = 60,
    life = 0.5,
    rnd = Math.random
  }: { n?: number; speed?: number; life?: number; rnd?: () => number } = {}
) {
  for (let i = 0; i < n; i++) {
    const a = ((i + rnd() * 0.5) / n) * Math.PI * 2;
    const v = speed * (0.6 + rnd() * 0.4);
    list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, colour });
  }
}

/** Moves the particles one step (y grows downwards) and drops the spent ones, in place. */
export function stepParticles(list: Particle[], dt: number, gravity = 120) {
  let kept = 0;
  for (const p of list) {
    p.life -= dt;
    if (p.life <= 0) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += gravity * dt;
    list[kept++] = p;
  }
  list.length = kept;
}

/** Draws the particles as squares of `size` units that fade out. */
export function drawParticles(ctx: CanvasRenderingContext2D, list: readonly Particle[], size = 2) {
  ctx.save();
  for (const p of list) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.colour;
    ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
  }
  ctx.restore();
}

/** A screen shake: `time` seconds left at `amp` units. */
export type Shake = { time: number; amp: number };

/** Starts a shake (a hit: 2 units for 0.2 s). */
export const shake = (s: Shake, amp = 2, time = 0.2) => {
  s.time = time;
  s.amp = amp;
};

/** Counts the shake down by one step. */
export const stepShake = (s: Shake, dt: number) => {
  s.time = Math.max(0, s.time - dt);
};

/** Where to move the whole picture this frame: translate the canvas by it before drawing. Zero once the shake is over. */
export const shakeOffset = (s: Shake, rnd = Math.random) =>
  s.time > 0 ? { x: (rnd() * 2 - 1) * s.amp, y: (rnd() * 2 - 1) * s.amp } : { x: 0, y: 0 };
