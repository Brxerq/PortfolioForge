import type { View } from '../canvas';
import { THINGS } from './config';

/**
 * The Pixel runner's scene as shapes, without drawing: the game paints them on its canvas and the poster draws the
 * same ones as SVG, so the picture before Play is the game's own still frame. All in units; y grows downwards.
 */

/** A rectangle: x, y, width, height. */
export type Rect = [number, number, number, number];

/** A number from 0 to 1 for an index, the same every frame: the skyline and the poles do not flicker. */
export const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Where the field is drawn: the floor line, Dot's place, and the zoom of the world (more on a tall phone field). */
export function layout({ w, h, top }: View) {
  const k = Math.max(1, Math.min(1.8, (h - top) / 96));
  // On a phone Dot stays near the left edge, clear of Play and the result line in the middle.
  const dotX = w < 400 ? 30 : Math.max(40, w * 0.15);
  // On a tall field the floor sits higher, with a deeper deck under it.
  return { k, floor: h - (k > 1.2 ? 22 : 13) * k, dotX, ahead: (w - dotX) / k + 24 };
}

/** A few still pixels in the sky. */
export const stars = (w: number, top: number, floor: number): Rect[] =>
  Array.from({ length: 16 }, (_, i) => [hash(i + 40) * w, top + hash(i + 60) * (floor - top) * 0.55, 1, 1]);

/** A dot-matrix moon, high on the right: its disc and the dots of its lit crescent. */
export function moon(w: number, floor: number, k: number) {
  const x = w * 0.82;
  const y = floor - 82 * k;
  const dots: Rect[] = [];
  for (let dy = -10; dy <= 10; dy += 2.5)
    for (let dx = -10; dx <= 10; dx += 2.5)
      if (dx * dx + dy * dy <= 100 && (dx + 4) * (dx + 4) + (dy - 2) * (dy - 2) > 30)
        dots.push([x + dx * k, y + dy * k, 1.4 * k, 1.4 * k]);
  return { x, y, r: 16 * k, dots };
}

/** Slow clouds of dots (0.1x), `d` units run. */
export function clouds(w: number, floor: number, k: number, d: number): Rect[] {
  const shift = d * 0.1;
  const cw = 150 * k;
  const out: Rect[] = [];
  for (let i = Math.floor(shift / cw) - 1; i * cw - shift < w + cw; i++) {
    const cx = i * cw - shift + hash(i + 90) * 60 * k;
    const cy = floor - (60 + hash(i + 91) * 26) * k;
    for (let y = 0; y < 3; y++)
      for (let x = -4 + y * 1.5; x < 5 - y * 1.5 + hash(i + y) * 3; x++)
        out.push([cx + x * 3 * k, cy - y * 3 * k, 1.6 * k, 1.6 * k]);
  }
  return out;
}

/** The far towers (0.2x): bodies, roof edges and antennas, windows, and the few windows lit in the accent colour. */
export function towers(w: number, floor: number, k: number, d: number) {
  const far = d * 0.2;
  const tw = 30 * k;
  const out = { bodies: [] as Rect[], roofs: [] as Rect[], windows: [] as Rect[], lit: [] as Rect[] };
  for (let i = Math.floor(far / tw) - 1; i * tw - far < w + tw; i++) {
    const x = i * tw - far;
    const th = (16 + hash(i) * 38) * k;
    const bw = (12 + hash(i + 50) * 14) * k;
    out.bodies.push([x, floor - th, bw, th]);
    for (let wy = floor - th + 4 * k; wy < floor - 4 * k; wy += 5 * k)
      for (let wx = x + 3 * k; wx < x + bw - 2 * k; wx += 4 * k)
        // Hashed on the window's place in its tower, so a tower keeps its windows as it scrolls.
        if (hash(i * 31 + (wx - x) * 0.37 + (wy - floor) * 0.11) > 0.62)
          (hash(i * 7 + (wx - x) * 0.21 + (wy - floor) * 0.43) > 0.86 ? out.lit : out.windows).push([
            wx,
            wy,
            1.4 * k,
            1.4 * k
          ]);
    // A roof edge and an antenna on the taller towers, so they read as buildings, not boxes.
    out.roofs.push([x - 1 * k, floor - th - 1.5 * k, bw + 2 * k, 1.5 * k]);
    if (th > 38 * k) out.roofs.push([x + bw / 2, floor - th - 9 * k, 1 * k, 8 * k]);
  }
  return out;
}

/** The poles (0.5x): each pole's x and the next one's, for the sagging cable between them; `top` is the crossbar. */
export function poles(w: number, floor: number, k: number, d: number) {
  const mid = d * 0.5;
  const gap = 96 * k;
  const out: { i: number; x: number; nx: number }[] = [];
  for (let i = Math.floor(mid / gap) - 1; i * gap - mid < w + gap; i++)
    out.push({ i, x: i * gap - mid + hash(i + 7) * 10 * k, nx: (i + 1) * gap - mid + hash(i + 8) * 10 * k });
  return { top: floor - 46 * k, list: out };
}

/** The deck under the floor line: a tick every 24 units and a few dots, moving with Dot. */
export function deck(w: number, floor: number, k: number, d: number) {
  const tick = 24 * k;
  const out = { ticks: [] as Rect[], dots: [] as Rect[] };
  for (let x = -(d % tick); x < w; x += tick) {
    out.ticks.push([x, floor + 2.5 * k, 6 * k, 1 * k]);
    for (let j = 1; j < 4; j++) out.dots.push([x + 12 * k - j * 2 * k, floor + (3 + j * 2.6) * k, 1 * k, 1 * k]);
  }
  return out;
}

/**
 * Before the first step: a byte, a bug and a drone wait ahead, right of Play, at these places (x from Dot, y up).
 * `end` is the right edge; on a narrow field they crowd closer to it, clear of Play in the middle.
 */
export const waiting = (end: number, narrow: boolean) => {
  const [byte, bug, drone] = narrow ? [52, 34, 12] : [108, 76, 30];
  return [
    { kind: 'byte', x: end - byte, y: 34 },
    { kind: 'bug', x: end - bug, y: 0 },
    { kind: 'drone', x: end - drone, y: THINGS.drone.y }
  ] as const;
};
