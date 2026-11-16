/** The part of a picture to keep, in the picture's own pixels (whole numbers). */
export type Crop = { x: number; y: number; w: number; h: number };

/** Width over height; `free` has none. */
export const RATIOS = { free: null, '1:1': 1, '4:3': 4 / 3, '16:9': 16 / 9 } as const;
export type RatioId = keyof typeof RATIOS;

// Logos (a company's, or `site.logo`) are often wide, so they start free.
const SQUARE = new Set(['avatar', 'favicon']);
const WIDE = new Set(['cover', 'scene', 'ogImage']);

/** The shape a field starts with: square for faces and the favicon, wide for covers and scenes. */
export const defaultRatio = (name?: string): RatioId =>
  name && SQUARE.has(name) ? '1:1' : name && WIDE.has(name) ? '16:9' : 'free';

const MIN_SIDE = 16;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const heightFor = (w: number, r: number) => (r === 1 ? w : Math.max(1, Math.round(w / r)));

/** Keeps a crop inside a `W` x `H` picture, at least 16 px a side (or the picture), in the ratio `r`. */
export function fit(c: Crop, W: number, H: number, r: number | null): Crop {
  const min = Math.min(MIN_SIDE, W, H);
  let w = clamp(Math.round(c.w), min, W);
  let h = r ? heightFor(w, r) : clamp(Math.round(c.h), min, H);
  if (r && h > H) {
    h = H;
    w = r === 1 ? h : Math.min(W, Math.max(1, Math.round(h * r)));
  }
  return { x: clamp(Math.round(c.x), 0, W - w), y: clamp(Math.round(c.y), 0, H - h), w, h };
}

/** The largest crop of ratio `r` in the middle of the picture; the whole picture when free. */
export function startCrop(W: number, H: number, r: number | null): Crop {
  if (!r) return { x: 0, y: 0, w: W, h: H };
  const w = Math.min(W, Math.round(H * r));
  const c = fit({ x: 0, y: 0, w, h: 0 }, W, H, r);
  return fit({ ...c, x: (W - c.w) / 2, y: (H - c.h) / 2 }, W, H, r);
}

/** Changes the size by `dw`, `dh` around the crop's middle (a ratio follows the width). */
export function resizeBy(c: Crop, dw: number, dh: number, W: number, H: number, r: number | null): Crop {
  const { w, h } = fit({ x: 0, y: 0, w: c.w + dw, h: c.h + dh }, W, H, r);
  return fit({ x: c.x + (c.w - w) / 2, y: c.y + (c.h - h) / 2, w, h }, W, H, r);
}

/** Sets the size from the top left corner, as a drag of the corner handle does; it stops at the picture's edge. */
export function resizeTo(c: Crop, w: number, h: number, W: number, H: number, r: number | null): Crop {
  let cw = Math.min(w, W - c.x);
  if (r) cw = Math.min(cw, (H - c.y) * r);
  return fit({ x: c.x, y: c.y, w: cw, h: Math.min(h, H - c.y) }, W, H, r);
}

/** One key press along one side: 2% of that side's length, at least 1 px. */
export const keyStep = (side: number) => Math.max(1, Math.round(side / 50));

const MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
};

/**
 * The crop after a key: arrows move it; Shift with arrows changes its width (left, right) or height (up, down),
 * or with a ratio both (right and down grow); + or = grows, - or _ shrinks. Other keys give null.
 */
export function keyCrop(c: Crop, key: string, shift: boolean, W: number, H: number, r: number | null): Crop | null {
  const sx = keyStep(W);
  const sy = keyStep(H);
  if (key === '+' || key === '=') return resizeBy(c, sx, sy, W, H, r);
  if (key === '-' || key === '_') return resizeBy(c, -sx, -sy, W, H, r);
  const move = MOVES[key];
  if (!move) return null;
  const [dx, dy] = move;
  if (!shift) return fit({ ...c, x: c.x + dx * sx, y: c.y + dy * sy }, W, H, r);
  // With a ratio the width leads, so the step is the width's.
  if (r) return resizeBy(c, (dx + dy) * sx, 0, W, H, r);
  return resizeBy(c, dx * sx, dy * sy, W, H, r);
}

/** The saved size: at most `maxSide` on the longer side; a square stays square. */
export function outSize(c: { w: number; h: number }, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(c.w, c.h));
  const w = Math.max(1, Math.round(c.w * scale));
  return { w, h: c.w === c.h ? w : Math.max(1, Math.round(c.h * scale)) };
}
