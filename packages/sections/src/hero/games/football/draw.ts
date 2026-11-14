import { BALL, BAR, GROUND, H, HEAD, HEAD_UP, KICK, MATCH, MOUTH, MOVEMENT, NET, W } from './config';
import { GLYPH_H, GLYPH_W, glyph } from './glyphs';
import { pose, type Player, type State } from './rules';

export const SCALE = 2;
const pixel = (v: number) => Math.round(v * SCALE) / SCALE;
const INK = '#131528',
  LIGHT = '#fff3d6',
  GOLD = '#ffc873',
  BLUE = '#76d4ff';
const CROWD = ['#a17eae', '#63769e', '#bca1a2', '#db926b', '#518c92', '#8b6685'];
const SKIN = ['#e3ad87', '#c98f6b', '#a86f4f', '#f0c8a0'];
const HAIR = ['#2a1d22', '#4a3226', '#1b1b24', '#8a6a3c'];
type Ctx = CanvasRenderingContext2D;

/** Set by `stadium()`. The live layers read it for their colours. */
let night = false;

function rect(ctx: Ctx, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function disc(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy += 0.5) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy) * 2) / 2;
    ctx.fillRect(pixel(x - w), pixel(y + dy), 2 * w + 0.5, 0.5);
  }
}

function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy += 0.5) {
    const w = Math.floor(rx * Math.sqrt(1 - (dy * dy) / (ry * ry)) * 2) / 2;
    ctx.fillRect(pixel(x - w), pixel(y + dy), 2 * w + 0.5, 0.5);
  }
}

/**
 * An opaque stipple: every other pixel (`quarter`: every fourth) of one colour. It fades an edge the pixel-art
 * way, so the picture keeps a small palette where a translucent layer would mint a new colour per pixel under it.
 */
function stipple(
  ctx: Ctx,
  color: string,
  x: number,
  y: number,
  rx: number,
  ry: number,
  quarter: boolean,
  round = true
) {
  ctx.fillStyle = color;
  for (let j = Math.round(-ry * 2); j <= Math.round(ry * 2); j++) {
    const w = round ? Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j / 2) ** 2 / (ry * ry))) * 2) : Math.round(rx * 2);
    for (let i = -w; i <= w; i++) {
      if (quarter ? (i & 1) === 0 && (j & 1) === 0 : ((i + j) & 1) === 0)
        ctx.fillRect(pixel(x) + i / 2, pixel(y) + j / 2, 0.5, 0.5);
    }
  }
}

function line(ctx: Ctx, color: string, x: number, y: number, ex: number, ey: number, size = 0.5) {
  ctx.fillStyle = color;
  const steps = Math.ceil(Math.max(Math.abs(ex - x), Math.abs(ey - y)) * SCALE);
  for (let i = 0; i <= steps; i++) {
    const t = i / (steps || 1);
    ctx.fillRect(pixel(x + (ex - x) * t), pixel(y + (ey - y) * t), size, size);
  }
}

/** Pixel text centred on x, y. `cell` is the size of one font pixel in units. */
function text(ctx: Ctx, value: string, color: string, x: number, y: number, cell: number) {
  ctx.fillStyle = color;
  const left = x - ((value.length * (GLYPH_W + 1) - 1) * cell) / 2,
    top = y - (GLYPH_H * cell) / 2;
  for (let i = 0; i < value.length; i++) {
    const rows = glyph(value[i]!);
    if (!rows) continue;
    for (let n = 0; n < rows.length; n++) {
      if (rows[n] === '1') {
        ctx.fillRect(
          pixel(left + (i * (GLYPH_W + 1) + (n % GLYPH_W)) * cell),
          pixel(top + Math.floor(n / GLYPH_W) * cell),
          cell,
          cell
        );
      }
    }
  }
}

function hash(i: number) {
  return ((Math.imul(i + 1, 0x45d9f3b) ^ (i * i * 733)) >>> 0) % 1009;
}

function lightTower(ctx: Ctx, x: number, direction: number) {
  if (night) {
    for (let y = 20; y < 44; y += 0.5) {
      const distance = y - 20;
      rect(
        ctx,
        '#b0c9ff19',
        pixel(x - direction * distance * 0.65 - 10 - distance * 0.35),
        y,
        pixel(20 + distance * 0.7),
        0.5
      );
    }
  }
  stipple(ctx, night ? '#31456f' : '#e69a92', x, 15.5, 26, 26, true);
  stipple(ctx, night ? '#31456f' : '#e69a92', x, 15.5, 17, 17, false);
  stipple(ctx, night ? '#5f7fb4' : '#f6b9a2', x, 15.5, 10, 10, false);
  for (let y = 22; y < 56; y += 3.5) {
    line(ctx, '#34304b', x - 2, y, x + 2, y + 3.5);
    line(ctx, '#554058', x + 2, y, x - 2, y + 3.5);
  }
  rect(ctx, '#26243c', x - 2.5, 20, 1, 35);
  rect(ctx, '#4a3854', x + 2, 20, 1, 35);
  rect(ctx, '#352d49', x - 12, 11, 24, 10);
  rect(ctx, '#9a6d7e', x - 11, 11, 22, 0.5);
  rect(ctx, '#1b2036', x - 10, 12.5, 20, 6.5);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 2; j++) {
      const px = x - 8.5 + i * 3;
      rect(ctx, night ? '#a9c9ff' : '#eeb389', px, 13.5 + j * 2.5, 2.5, 2);
      rect(ctx, night ? '#f2f7ff' : LIGHT, px + 0.5, 13.5 + j * 2.5, 1.5, 1);
    }
  line(ctx, '#dc9e96', x + direction * 12, 12, x + direction * 19, 12);
}

function fan(ctx: Ctx, x: number, y: number, n: number, near: boolean) {
  const left = x < W / 2;
  const kit = n % 7 === 0 ? (left ? '#4f9be0' : '#d6485c') : n % 11 === 0 ? '#f2e6c8' : CROWD[n % CROWD.length]!;
  const up = (n % 2) / 2;
  if (near) {
    rect(ctx, kit, x, y + 1.5 - up, 2.5, 1.5);
    rect(ctx, SKIN[n % 4]!, x + 0.5, y - up, 1.5, 1.5);
    rect(ctx, HAIR[(n >> 2) & 3]!, x + 0.5, y - up, 1.5, 0.5);
    if (n % 5 === 0) rect(ctx, SKIN[n % 4]!, x + 2.5, y + 0.5 - up, 0.5, 1);
  } else {
    rect(ctx, kit, x, y + 1 - up, 2, 1.5);
    rect(ctx, SKIN[n % 4]!, x + 0.5, y - up, 1, 1);
    rect(ctx, HAIR[(n >> 2) & 3]!, x + 0.5, y - up, 1, 0.5);
  }
}

function stands(ctx: Ctx) {
  rect(ctx, '#222b46', 0, 44, W, 34);
  for (let y = 44; y < 76; y += 0.5) {
    const left = pixel(Math.max(0, 21 - (y - 44) * 1.5));
    rect(ctx, '#353d59', left, y, W - 2 * left, 0.5);
  }
  rect(ctx, '#191f38', 0, 55, W, 5);
  rect(ctx, '#5b5270', 0, 56, W, 0.5);
  rect(ctx, '#c69489', 0, 57.5, W, 0.5);
  rect(ctx, '#384359', 0, 58, W, 1);
  for (let row = 0; row < 9; row++) {
    const near = row >= 4;
    const y = row < 4 ? 45 + row * 2.5 : 59.5 + (row - 4) * 2;
    const left = row < 4 ? Math.max(1, 24 - row * 5) : 1;
    rect(ctx, row % 2 ? '#3d4564' : '#29344e', left - 1, y + 1.5, W - 2 * left + 2, near ? 2 : 1.5);
    for (let x = left + (near ? (row % 2) * 1.5 : 0); x < W - left; x += near ? 3 : 2.5) {
      const n = hash(Math.floor(x * 2) + row * 309);
      if (n % 9 < 2 || Math.abs(((x + 18) % 42) - 21) < 1.4) continue;
      fan(ctx, x, y, n, near);
    }
  }
  // Hanging banners and the aisle steps.
  for (const [x, y, w, color] of [
    [34, 47.5, 17, '#2f5fa8'],
    [189, 47.5, 17, '#a8323f'],
    [62, 62, 13, '#c9962f'],
    [163, 62, 13, '#2d8a82']
  ] as const) {
    rect(ctx, color, x, y, w, 3);
    rect(ctx, LIGHT, x, y + 1, w, 0.5);
    rect(ctx, '#0000003a', x, y + 2.5, w, 0.5);
  }
  for (const x of [18, 62, 178, 222]) {
    line(ctx, '#8291a5', x, 44, x + (x < W / 2 ? -6 : 6), 74);
    line(ctx, '#4a566e', x + 1, 44, x + 1 + (x < W / 2 ? -6 : 6), 74);
  }
  // The roof throws a shadow on the upper rows.
  rect(ctx, '#0d1124', 0, 42, W, 2);
  rect(ctx, '#5b5270', 0, 41.5, W, 0.5);
  rect(ctx, '#0a0e1f', 0, 44, W, 1);
  stipple(ctx, '#0a0e1f', W / 2, 45.5, W / 2, 1, false, false);
  stipple(ctx, '#0a0e1f', W / 2, 47.5, W / 2, 1, false, false);
  stipple(ctx, '#0a0e1f', W / 2, 49.5, W / 2, 1, true, false);

  if (night) rect(ctx, '#07112873', 0, 44, W, 23);
  rect(ctx, '#1b2137', W / 2 - 24, 54.5, 48, 5.5);
  rect(ctx, '#ba8d84', W / 2 - 23, 55, 46, 0.5);
  text(ctx, 'HOME ARENA', LIGHT, W / 2, 57.5, 0.5);

  // Railing, then the ad boards with a glossy LED face.
  rect(ctx, '#171e32', 0, 67.5, W, 10);
  rect(ctx, '#9e7d89', 0, 66.5, W, 0.5);
  for (let x = 2; x < W; x += 6) rect(ctx, '#56617c', x, 66.5, 0.5, 1);
  rect(ctx, '#37435c', 0, 77, W, 0.5);
  const boards = [
    ['PASS', '#2a3767', '#d7e5ff', '#8299f8'],
    ['SHOOT', '#21505a', '#c5f3f5', '#75d1d4'],
    ['SCORE', '#ffcb76', '#2b2134', '#fff3bc'],
    ['TEAMWORK', '#55345b', '#ffe2f6', '#da98cc'],
    ['WIN', '#28564b', '#e0ffe6', '#8ce3aa']
  ];
  const width = W / boards.length;
  boards.forEach(([label, screen, ink, edge], i) => {
    const x = i * width;
    rect(ctx, screen!, x + 0.5, 68.5, width - 1, 7.5);
    ctx.fillStyle = '#00000020';
    for (let yy = 68.5; yy < 76; yy += 1)
      for (let xx = x + 0.5; xx < x + width - 0.5; xx += 1) ctx.fillRect(xx, yy, 0.5, 0.5);
    rect(ctx, edge!, x + 1.5, 69, width - 3, 0.5);
    rect(ctx, '#0000003c', x + 0.5, 75, width - 1, 1);
    rect(ctx, '#171e32', x + 2, 75.5, width - 4, 0.5);
    // The end boards sit behind the goals: centre their text in the part that stays clear.
    const cx = (Math.max(x + 0.5, MOUTH + 1) + Math.min(x + width - 0.5, W - MOUTH - 1)) / 2;
    text(ctx, label!, '#00000040', cx + 0.5, 72.5, 0.5);
    text(ctx, label!, ink!, cx, 72, 0.5);
    rect(ctx, '#ffffff1a', x + 0.5, 68.5, 0.5, 7.5);
  });
}

function pitch(ctx: Ctx) {
  const top = 77.5;
  rect(ctx, '#23655d', 0, top, W, H - top);
  for (let y = top; y < H; y += 0.5) {
    const depth = (y - top) / (H - top);
    const width = 14 + depth * 11;
    const palette =
      y < 85
        ? ['#235f5a', '#2a6a60']
        : y < 91
          ? ['#286a61', '#347769']
          : y < 110
            ? ['#307b63', '#3a8a6a']
            : ['#276f5b', '#327e64'];
    for (let lane = -10; lane <= 9; lane++) {
      const x = pixel(W / 2 + lane * width);
      rect(ctx, palette[lane & 1]!, x, y, pixel(W / 2 + (lane + 1) * width) - x, 0.5);
    }
  }
  for (let i = 0; i < 430; i++) {
    const x = (hash(i + 351) % 480) / 2;
    const y = 78 + (hash(i + 1401) % 84) / 2;
    rect(ctx, i % 5 === 0 ? '#579978' : '#2b735e', x, y, 0.5 + (i % 3) * 0.5, 0.5);
  }
  // Haze at the far edge and a darker near edge give the flat pitch some depth.
  rect(ctx, '#1b3f4f', 0, top, W, 1);
  stipple(ctx, '#1b3f4f', W / 2, top + 2, W / 2, 1, false, false);
  stipple(ctx, '#1b3f4f', W / 2, top + 4, W / 2, 1, false, false);
  stipple(ctx, '#1b3f4f', W / 2, top + 6, W / 2, 1, true, false);
  stipple(ctx, '#1b5445', W / 2, 115, W / 2, 1.5, true, false);
  stipple(ctx, '#1b5445', W / 2, 118.5, W / 2, 1.5, false, false);
  if (night) {
    rect(ctx, '#071c3e40', 0, top, W, H - top);
    for (const x of [58, 182]) {
      stipple(ctx, '#3a8678', x, 101, 56, 16, true);
      stipple(ctx, '#3a8678', x, 101, 34, 11, false);
    }
  } else {
    stipple(ctx, '#5cae82', 173, 101, 66, 16, true);
    stipple(ctx, '#5cae82', 173, 101, 34, 9, false);
  }
  const chalk = night ? '#87aaab' : '#93bda3';
  rect(ctx, chalk, 0, 88, W, 0.5);
  rect(ctx, chalk, 0, 113, W, 0.5);
  rect(ctx, chalk, W / 2, 88, 0.5, 25);
  rect(ctx, chalk, W / 2 - 1, 100, 2, 1);
  for (const side of [-1, 1]) {
    const x = side < 0 ? MOUTH : W - MOUTH;
    const end = x - side * 23;
    line(ctx, chalk, end, 94, end - side * 2.5, 108);
    line(ctx, chalk, x, 94, end, 94);
    line(ctx, chalk, x, 108, end - side * 2.5, 108);
    const six = x - side * 11;
    line(ctx, chalk, six, 97.5, six - side * 1, 104.5);
    line(ctx, chalk, x, 97.5, six, 97.5);
    line(ctx, chalk, x, 104.5, six - side, 104.5);
    const spot = x - side * 16;
    rect(ctx, chalk, spot - 0.5, 100.5, 1.5, 1);
    for (let i = 0; i <= 22; i++) {
      const a = ((i / 22) * 2 - 1) * 0.9;
      rect(ctx, chalk, pixel(spot - side * Math.cos(a) * 11), pixel(101 + Math.sin(a) * 4.6), 0.5, 0.5);
    }
    // A worn patch in front of each goal.
    for (let i = 0; i < 28; i++) {
      const px = x - side * (6 + (hash(i + 2100 + side * 50) % 26) / 2);
      rect(ctx, i % 3 ? '#4f8a5a' : '#7f9a63', pixel(px), 95 + (hash(i + 2300) % 26) / 2, 0.5 + (i % 2) * 0.5, 0.5);
    }
  }
  for (let i = 0; i < 130; i++) {
    const a = (i / 130) * 2 * Math.PI;
    rect(ctx, chalk, pixel(W / 2 + Math.cos(a) * 17), pixel(100.5 + Math.sin(a) * 6), 0.5, 0.5);
  }
  rect(ctx, '#82ae93', 0, GROUND + 0.5, W, 0.5);
  rect(ctx, '#296952', 0, GROUND + 1, W, 0.5);
  rect(ctx, '#27574f', 0, H - 1, W, 1);
}

const NET_COLS = 7,
  NET_ROWS = 9;

/**
 * The side net: a lattice between the goal mouth and the back stanchion. `amp` pushes nodes out in a
 * ripple that travels from the ball (bx, by) and dies away.
 */
function netLines(ctx: Ctx, side: number, amp: number, age: number, bx: number, by: number, alpha: number) {
  const x0 = side < 0 ? MOUTH : W - MOUTH;
  ctx.globalAlpha = alpha;
  for (let strand = 0; strand < NET_COLS + NET_ROWS; strand++) {
    const column = strand < NET_COLS;
    const count = column ? NET_ROWS : NET_COLS;
    let px = 0,
      py = 0;
    for (let k = 0; k < count; k++) {
      const u = column ? strand / (NET_COLS - 1) : k / (NET_COLS - 1);
      const v = column ? k / (NET_ROWS - 1) : (strand - NET_COLS) / (NET_ROWS - 1);
      const top = BAR + 1 + u * 2.5;
      let x = x0 + side * u * NET.depth,
        y = top + v * (GROUND - top);
      if (amp) {
        const d = Math.hypot(x - bx, y - by);
        const wave = amp * Math.exp(-d / 16) * Math.cos(d * 0.5 - age * 30);
        x += side * wave;
        y += wave * 0.25;
      }
      if (k) line(ctx, '#9ab5bb', px, py, x, y);
      px = x;
      py = y;
    }
  }
  ctx.globalAlpha = 1;
}

/** Static frame and resting net, baked into the backdrop. */
function goalFrame(ctx: Ctx, side: number) {
  const x = side < 0 ? MOUTH : W - MOUTH;
  const back = x + side * NET.depth;
  const left = Math.min(x, back);
  // Shade grows toward the back wall: a quarter of the pixels, then half, then three in four.
  ctx.fillStyle = '#0a1022';
  for (let k = 0; k < NET.depth * 2; k++) {
    const cx = x + (side * k) / 2 - (side < 0 ? 0.5 : 0);
    const top = pixel(BAR + 1 + (k / 2 / NET.depth) * 2.5);
    for (let j = 0; top + j / 2 < GROUND; j++) {
      const keep = k < 10 ? (k & 1) === 0 && (j & 1) === 0 : k < 20 ? ((k + j) & 1) === 0 : !(k & 1 && j & 1);
      if (keep) ctx.fillRect(cx, top + j / 2, 0.5, 0.5);
    }
  }
  netLines(ctx, side, 0, 0, 0, 0, 0.36);
  rect(ctx, '#4a536e', left, GROUND, NET.depth + 1, 1.5);
  rect(ctx, '#2a3249', left, GROUND + 1.5, NET.depth + 1, 0.5);
  line(ctx, '#78879b', back, BAR + 3, back, GROUND, 1);
  rect(ctx, '#aab6c8', back - (side < 0 ? 0 : 0.5), BAR + 3, 0.5, GROUND - BAR - 3);
  line(ctx, '#a7a6b6', x, BAR, back, BAR + 3, 1);
  const bar = Math.min(x, x + side * MOUTH);
  rect(ctx, '#3b465f', bar, BAR + 0.5, MOUTH, 1.5);
  rect(ctx, '#dce6e2', bar, BAR - 1, MOUTH, 1.5);
  rect(ctx, '#ffffff', bar, BAR - 1, MOUTH, 0.5);
  rect(ctx, '#8fa0ac', bar, BAR + 0.5, MOUTH, 0.5);
  // Front upright: bright face, shaded side.
  rect(ctx, LIGHT, x - 1, BAR - 1, 1.5, GROUND - BAR + 1);
  rect(ctx, '#98a8b4', x + (side < 0 ? 0 : -1), BAR, 0.5, GROUND - BAR);
  rect(ctx, '#4a536e', x - 1.5, GROUND - 0.5, 3, 1.5);
}

export function stadium(ctx: Ctx, dark: boolean) {
  night = dark;
  ballFrames ??= buildBall();
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  const sky = night
    ? ['#0b1027', '#111733', '#151d3b', '#1a2545', '#202d51', '#27385e', '#2d4067', '#334970', '#3c5176']
    : ['#4a406b', '#5a4774', '#6d507e', '#895a81', '#a96986', '#c27a89', '#d98e8b', '#e6a091', '#efb19a'];
  sky.forEach((color, i) => {
    rect(ctx, color, 0, i * 6, W, 6);
    if (i) for (let x = i % 2; x < W; x += 2) rect(ctx, color, x, i * 6 - 0.5, 1, 0.5);
  });
  if (night) {
    for (let i = 0; i < 42; i++) {
      const x = (hash(i + 1600) % 480) / 2;
      const y = 2 + (hash(i + 1700) % 72) / 2;
      rect(ctx, i % 6 === 0 ? '#d7e8ff' : '#7186ad', x, y, i % 6 === 0 ? 1 : 0.5, 0.5);
    }
    stipple(ctx, '#35507f', 173, 24, 18, 18, true);
    stipple(ctx, '#35507f', 173, 24, 13, 13, false);
    disc(ctx, 173, 24, 10, '#405781');
    disc(ctx, 173, 24, 8, '#d7e6f9');
    disc(ctx, 171.5, 22.5, 1.5, '#aabeda');
    disc(ctx, 175.5, 26.5, 1, '#aabeda');
  } else {
    stipple(ctx, '#e8a08f', 173, 35, 23, 23, true);
    stipple(ctx, '#e8a08f', 173, 35, 18, 18, false);
    disc(ctx, 173, 35, 14, '#f7b98f');
    disc(ctx, 173, 35, 12, '#ffd1a2');
    for (const [x, y, w] of [
      [4, 28, 27],
      [53, 23, 37],
      [134, 23, 23],
      [156, 37, 51],
      [201, 25, 39]
    ] as const) {
      rect(ctx, '#d79196', x, y, w, 1.5);
      rect(ctx, '#edaa9e', x + 5, y - 1, w - 11, 1);
    }
  }
  for (let x = 0; x < W; x += 3) {
    const top = 36 + (hash(x) % 12);
    rect(ctx, night ? '#1a243f' : '#67516f', x, top, 2.5 + (hash(x + 49) % 4), 52 - top);
    if (hash(x) % 9 === 0) rect(ctx, night ? '#ddbe87' : '#dfaa90', x + 1, top + 2, 0.5, 0.5);
  }
  lightTower(ctx, 36, -1);
  lightTower(ctx, W - 36, 1);
  stands(ctx);
  pitch(ctx);
  goalFrame(ctx, -1);
  goalFrame(ctx, 1);
}

/** Drawn over the ball so a goal reads as the ball inside the net; ripples after a goal. */
function netMesh(ctx: Ctx, side: number, s: State, reduced: boolean) {
  if (s.net.side !== side || s.net.age >= NET.ripple) return;
  const amp = reduced ? 0 : Math.min(s.net.power / 200, 1) * 3.4 * Math.max(0, 1 - s.net.age / 0.75);
  netLines(ctx, side, amp, s.net.age, s.b.x, s.b.y, 0.62);
}

function shadow(ctx: Ctx, x: number, air: number, width: number) {
  const w = pixel(width * (1 - Math.min(0.55, air / 90)));
  ctx.globalAlpha = 0.5 * (1 - Math.min(0.6, air / 160));
  ellipse(ctx, x, GROUND + 2, w, 1.5, '#06161c');
  ctx.globalAlpha = 1;
}

function sprite(ctx: Ctx, atlas: HTMLImageElement | null, o: Player, s: State, cpu: boolean, hop: number) {
  const state = pose(o);
  const kick = o.kick >= 0;
  const run = state === 'run' ? Math.sin(o.stride) : 0;
  const age = state === 'land' ? o.land / MOVEMENT.landing : 0;
  const bob = kick
    ? 0
    : pixel(Math.abs(run) * -0.75 + age + (state === 'idle' ? Math.sin((s.t * Math.PI * 2) / 2.4) * 0.45 : 0));
  ctx.save();
  ctx.translate(pixel(o.x), pixel(o.y) - hop);
  ctx.scale(o.dir, 1);
  if (atlas) {
    const phase = Math.floor(s.t * 5) % 4;
    let frame = 12 + phase;
    if (state === 'windup') frame = Math.min(5, Math.floor((o.kick / KICK.contact) * 6));
    if (state === 'contact') frame = 6 + Math.min(1, Math.floor((o.kick - KICK.contact) / (KICK.contactHold / 2)));
    if (state === 'follow-through')
      frame =
        8 +
        Math.min(
          2,
          Math.floor(
            (o.kick - KICK.contact - KICK.contactHold) / ((KICK.followThrough - KICK.contact - KICK.contactHold) / 3)
          )
        );
    if (state === 'recovery')
      frame = 11 + Math.min(4, Math.floor((o.kick - KICK.followThrough) / ((KICK.duration - KICK.followThrough) / 5)));
    // The last four rows carry a counter-flipped 7 for the left-facing the computer kit.
    const kitY = cpu ? (o.dir < 0 ? 448 : 0) : 224;
    const sx = (frame % 4) * 56,
      sy = Math.floor(frame / 4) * 56 + kitY;
    if (kick) ctx.drawImage(atlas, sx, sy, 56, 56, -14, -28, 28, 28);
    else {
      const lift = state === 'jump' ? 1.5 : state === 'fall' ? 0.5 : 0;
      ctx.drawImage(atlas, sx, sy, 56, 45, -14, -28 + bob, 28, 22.5 - Math.max(0, bob));
      const stride = pixel(run * 2);
      ctx.drawImage(atlas, sx, sy + 45, 29, 11, -14 - stride, -5.5 - lift - Math.max(0, stride / 2), 14.5, 5.5);
      ctx.drawImage(atlas, sx + 29, sy + 45, 27, 11, 0.5 + stride, -5.5 - lift - Math.max(0, -stride / 2), 13.5, 5.5);
    }
  } else {
    // Legible silhouettes while loading or if the image is unavailable.
    rect(ctx, INK, -5 - run, -3, 4.5, 3);
    rect(ctx, INK, kick ? 4 : run, kick ? -5.5 : -3, 5, 3);
    rect(ctx, cpu ? '#c8203b' : '#407fc2', -5, -11 + bob, 10, 8);
    disc(ctx, 0, -HEAD_UP + bob, HEAD + 0.5, INK);
    disc(ctx, 0, -HEAD_UP + bob, HEAD - 1, '#e3ad87');
    // Hair: the top of the head, a fringe over the brow and down the back to the neck (the face looks to +x).
    const hair = cpu ? '#33282a' : '#a06044',
      r = HEAD - 1;
    for (let dy = -r; dy <= 3; dy += 0.5) {
      const w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) * 2) / 2;
      const front = dy <= -3 ? w : dy <= -2 ? w - 2 : -1.5;
      ctx.fillStyle = hair;
      ctx.fillRect(pixel(-w), pixel(-HEAD_UP + bob + dy), pixel(front + w) + 0.5, 0.5);
    }
    rect(ctx, LIGHT, 1, -18 + bob, 4, 3);
    rect(ctx, INK, 3, -18 + bob, 1.5, 3);
  }
  ctx.restore();
}

const TAU = Math.PI * 2,
  FRAMES = 24,
  CELL = 22;
const TONES = ['#66749a', '#95a1bd', '#c3cbdc', '#edf0f6', '#ffffff'];
const PATCH = ['#151829', '#232842', '#343b5c'];
let ballFrames: HTMLCanvasElement | null = null;

/**
 * One sheet of rotation frames, shaded per pixel like a sphere: 12 dark patches joined by seams, lit from
 * the upper left, with a dither where the tones meet. Built once; the draw loop only copies a frame.
 */
function buildBall() {
  const sheet = document.createElement('canvas');
  sheet.width = FRAMES * CELL;
  sheet.height = CELL;
  const g = sheet.getContext('2d');
  if (!g) return null;
  const v = [0, 0, 1, 0, 0, -1];
  const tilt = Math.atan(2);
  for (let k = 0; k < 5; k++)
    for (const [polar, shift] of [
      [tilt, 0],
      [Math.PI - tilt, Math.PI / 5]
    ] as const) {
      const a = (k * TAU) / 5 + shift;
      v.push(Math.sin(polar) * Math.cos(a), Math.sin(polar) * Math.sin(a), Math.cos(polar));
    }
  for (let f = 0; f < FRAMES; f++) {
    const cs = Math.cos((f / FRAMES) * TAU),
      sn = Math.sin((f / FRAMES) * TAU);
    for (let iy = 0; iy < CELL; iy++)
      for (let ix = 0; ix < CELL; ix++) {
        const x = (ix + 0.5 - CELL / 2) / 9,
          y = (iy + 0.5 - CELL / 2) / 9,
          r2 = x * x + y * y;
        if (r2 > 1.25) continue;
        let color = INK;
        if (r2 <= 1) {
          const z = Math.sqrt(1 - r2),
            px = x * cs + y * sn,
            py = y * cs - x * sn;
          let d1 = -2,
            d2 = -2;
          for (let i = 0; i < v.length; i += 3) {
            const d = px * v[i]! + py * v[i + 1]! + z * v[i + 2]!;
            if (d > d1) {
              d2 = d1;
              d1 = d;
            } else if (d > d2) d2 = d;
          }
          const light = Math.max(0, Math.min(1, -0.42 * x - 0.5 * y + 0.75 * z));
          const level = light * 4 + 0.5 + ((ix + iy) & 1 ? 0.22 : -0.22);
          const tone = Math.max(0, Math.min(4, Math.floor(level)));
          if (d1 > 0.94) color = PATCH[Math.min(2, tone >> 1)]!;
          else if (d1 - d2 < 0.05) color = TONES[Math.max(0, tone - 1)]!;
          else color = light > 0.95 && r2 < 0.45 ? '#ffffff' : TONES[tone]!;
        }
        g.fillStyle = color;
        g.fillRect(f * CELL + ix, iy, 1, 1);
      }
  }
  return sheet;
}

function puff(ctx: Ctx, x: number, y: number, r: number, alpha: number) {
  if (alpha < 0.03) return;
  ctx.globalAlpha = alpha;
  disc(ctx, x, y, r, night ? '#9aa6bc' : '#d8ccaa');
  disc(ctx, x - r * 0.3, y - r * 0.3, r * 0.5, night ? '#cdd6e6' : '#f4ead0');
  ctx.globalAlpha = 1;
}

/**
 * rules.ts records no kick type, so it is read from the kicker once, when a new impact shows up:
 * 0 post or other, 1 standing, 2 run, 3 jump, 4 chip. `px` is where the kicker stood.
 */
const kick = { x: Infinity, y: 0, age: Infinity, kind: 0, px: 0 };
const SHAKE = [
  [1, 1],
  [2, 1],
  [3, 1],
  [2, 3],
  [1, 2]
];
let shakeX = 0,
  shakeY = 0;

function latch(s: State) {
  const i = s.impact,
    a = s.p,
    c = s.c;
  if (i.age < kick.age || i.x !== kick.x || i.y !== kick.y) {
    const okA = a.struck && a.kick >= 0 && a.dir === i.dir,
      okC = c.struck && c.kick >= 0 && c.dir === i.dir;
    const o = okA && (!okC || Math.abs(a.x - i.x) <= Math.abs(c.x - i.x)) ? a : okC ? c : null;
    kick.kind = !o ? 0 : o.chip ? 4 : o.y < GROUND ? 3 : o.dir * o.vx > 35 ? 2 : 1;
    kick.px = o ? o.x : i.x;
  }
  kick.x = i.x;
  kick.y = i.y;
  kick.age = i.age;
}

/** Whole device pixels, alternating each tick and fading out, so the picture jolts without blurring. */
function shake(s: State, reduced: boolean) {
  shakeX = shakeY = 0;
  if (reduced) return;
  const { impact: i, net } = s;
  let k = 0,
    ax = 0,
    ay = 0;
  if (i.age < 0.1 && i.power > 60) {
    k = 1 - i.age / 0.1;
    ax = SHAKE[kick.kind]![0]!;
    ay = SHAKE[kick.kind]![1]!;
  } else if (s.goal > 0 && net.age < 0.12 && net.power > 200) {
    k = 1 - net.age / 0.12;
    ax = ay = 2;
  }
  const sign = Math.floor(s.t * 60) & 1 ? 1 : -1;
  shakeX = sign * Math.round(ax * k);
  shakeY = -sign * Math.round(ay * k);
}

const hop = (age: number) => pixel(Math.abs(Math.sin(age * 12)) * 4 * Math.max(0, 1 - age));

function playerDust(ctx: Ctx, o: Player) {
  const state = pose(o);
  if (state === 'land') {
    const f = 1 - o.land / MOVEMENT.landing;
    puff(ctx, o.x - 5 - f * 5, GROUND - 0.5, 1 + f * 1.5, 0.55 * (1 - f));
    puff(ctx, o.x + 5 + f * 5, GROUND - 0.5, 1 + f * 1.5, 0.55 * (1 - f));
  } else if (state === 'run' && Math.abs(o.vx) > 25) {
    for (let k = 0; k < 3; k++) {
      const f = (o.stride * 0.5 + k / 3) % 1;
      puff(ctx, o.x - o.dir * (3 + f * 12), GROUND - 0.5 - f * 1.5, 0.5 + f * 1.2, 0.45 * (1 - f));
    }
  }
}

const FLAGS = [
  [24, '#4f9be0'],
  [70, '#4f9be0'],
  [170, '#d6485c'],
  [216, '#d6485c']
] as const;

/** Crowd, flags and boards: the parts of the stadium that move. */
function life(ctx: Ctx, s: State) {
  const cheer = s.goal > 0;
  for (let i = 0; i < (cheer ? 22 : 9); i++) {
    const slot = Math.floor(s.t * 5 + i * 0.37);
    if (hash(slot * 31 + i * 7) % (cheer ? 3 : 8)) continue;
    // Fan rows only: not the arena sign or the concourse between the tiers.
    const row = hash(slot * 17 + i * 3) % 29,
      x = pixel(4 + (hash(slot * 13 + i * 5) % 464) / 2),
      y = pixel(row < 16 ? 46 + row / 2 : 60 + (row - 16) / 2);
    rect(ctx, LIGHT, x, y, 1, 1);
    rect(ctx, '#ffffff55', x - 0.5, y + 0.5, 2, 0.5);
  }
  for (let f = 0; f < FLAGS.length; f++) {
    const x = FLAGS[f]![0],
      color = FLAGS[f]![1];
    rect(ctx, '#c9cfdd', x, 46.5, 0.5, 8.5);
    for (let c = 0; c < 5; c++) {
      const wave = Math.round(Math.sin(s.t * (cheer ? 9 : 4) + c * 0.9 + x) * (0.5 + c * 0.25) * 2) / 2;
      rect(ctx, color, x + 0.5 + c, 46.5 + wave, 1, 3);
      rect(ctx, LIGHT, x + 0.5 + c, 47.5 + wave, 1, 0.5);
    }
  }
  const sweep = ((s.t * 50) % (W + 60)) - 20,
    x0 = pixel(Math.max(0, sweep)),
    x1 = pixel(Math.min(W, sweep + 7));
  if (x1 > x0) {
    ctx.globalAlpha = 0.16;
    rect(ctx, '#ffffff', x0, 68.5, x1 - x0, 7.5);
    ctx.globalAlpha = 1;
  }
}

function football(ctx: Ctx, s: State, reduced: boolean) {
  const { b, impact } = s;
  const speed = Math.hypot(b.vx, b.vy);
  if (!ballFrames) return;
  const x = pixel(b.x),
    y = pixel(b.y);
  const frame = Math.round(((((b.angle % TAU) + TAU) % TAU) / TAU) * FRAMES) % FRAMES;
  if (!reduced && speed > 120 && impact.power >= KICK.power * 0.7 && impact.age < KICK.trail * 1.4) {
    const k = 1 - impact.age / (KICK.trail * 1.4);
    const tint = kick.kind === 3 ? BLUE : kick.kind === 2 ? GOLD : LIGHT;
    ctx.globalAlpha = 0.5 * k;
    line(ctx, tint, b.x - b.vx * 0.004, b.y - b.vy * 0.004, b.x - b.vx * 0.032, b.y - b.vy * 0.032, 1);
    if (kick.kind === 2)
      for (let n = 0; n < 4; n++) {
        const sx = -Math.sign(b.vx) * (6 + n * 2);
        line(ctx, LIGHT, b.x + sx, b.y - 4.5 + n * 3, b.x + sx - Math.sign(b.vx) * (9 - n * 1.5), b.y - 4.5 + n * 3);
      }
    for (let n = 3; n > 0; n--) {
      ctx.globalAlpha = (0.34 * k) / n;
      ctx.drawImage(
        ballFrames,
        frame * CELL,
        0,
        CELL,
        CELL,
        pixel(b.x - b.vx * 0.013 * n) - 5.5,
        pixel(b.y - b.vy * 0.013 * n) - 5.5,
        11,
        11
      );
    }
    ctx.globalAlpha = 1;
  }
  ctx.drawImage(ballFrames, frame * CELL, 0, CELL, CELL, x - 5.5, y - 5.5, 11, 11);
}

function effects(ctx: Ctx, s: State, reduced: boolean) {
  const { impact: i } = s,
    a = i.age,
    { kind, px } = kick;
  const big = kind === 3 ? 1.5 : kind === 2 ? 1.25 : 1;
  const tint = kind === 3 ? BLUE : GOLD;
  if (a < KICK.impact) {
    const r = reduced ? 2 : pixel((1.5 + a * 33) * big);
    line(ctx, LIGHT, i.x - r, i.y, i.x + r, i.y, 1);
    line(ctx, tint, i.x, i.y - r, i.x, i.y + r, 1);
    if (!reduced) {
      const d = pixel(r * 0.6);
      for (let n = 0; n < 4; n++)
        rect(ctx, LIGHT, pixel(i.x + (n & 1 ? d : -d) - 0.5), pixel(i.y + (n & 2 ? d : -d) - 0.5), 1, 1);
    }
  }
  if (!reduced && a < 0.2 && i.power > 60) {
    const count = kind >= 2 ? 12 : 8;
    for (let n = 0; n < count; n++) {
      const t = (n * Math.PI * 2) / count;
      const d = 2 + (35 + (n % 3) * 18) * a * big;
      const size = a < 0.12 && n % 3 ? 1 : 0.5;
      rect(
        ctx,
        n % 2 ? LIGHT : tint,
        pixel(i.x + Math.cos(t) * d + i.dir * a * 21),
        pixel(i.y + Math.sin(t) * d),
        size,
        size
      );
    }
  }
  if (!reduced && kind === 3 && a < 0.24) {
    ctx.globalAlpha = 1 - a / 0.24;
    const ring = 3 + a * 95;
    for (let n = 0; n < 16; n++) {
      const t = (n * Math.PI) / 8;
      rect(ctx, n % 2 ? LIGHT : BLUE, pixel(i.x + Math.cos(t) * ring), pixel(i.y + Math.sin(t) * ring * 0.8), 1, 0.5);
    }
    ctx.globalAlpha = 1;
  }
  // Dust kicked up by the foot: a short puff standing, a long low trail on the run, a spray for a chip.
  if (!reduced && a < 0.5 && (kind === 1 || kind === 2 || kind === 4)) {
    const count = kind === 2 ? 6 : kind === 4 ? 4 : 3;
    for (let n = 0; n < count; n++) {
      const t = a - n * 0.018;
      if (t < 0) continue;
      const f = t / 0.45;
      if (kind === 2) puff(ctx, px - i.dir * (n * 3.2 + t * 10), GROUND - 0.5 - f * 3, 1.3 + f * 2.6, 0.75 * (1 - f));
      else if (kind === 4)
        puff(
          ctx,
          px + i.dir * (5 + n * 2 + t * (10 + n * 3)),
          GROUND - 0.5 - (t * 34 - t * t * 70),
          0.8 + f * 1.6,
          0.6 * (1 - f)
        );
      else
        puff(ctx, px + i.dir * (2 - n * 2) - i.dir * t * 14, GROUND - 0.5 - f * (4 - n), 0.8 + f * 1.6, 0.6 * (1 - f));
    }
  }
  if (s.goal > 0) {
    const age = MATCH.celebration - s.goal;
    const accent = s.last < 0 ? GOLD : BLUE;
    const side = s.last;
    const mouth = side < 0 ? MOUTH : W - MOUTH;
    ctx.globalAlpha = reduced ? 0.4 : 0.3 + 0.2 * Math.sin(age * 16);
    rect(ctx, accent, Math.min(mouth, mouth + side * MOUTH), BAR - 1, MOUTH, 1.5);
    rect(ctx, accent, mouth - 1, BAR - 1, 1.5, GROUND - BAR + 1);
    ctx.globalAlpha = 1;
    if (!reduced) {
      const ox = side < 0 ? 8 : W - 8;
      for (let n = 0; n < 56; n++) {
        const h = hash(n * 5 + 77);
        const x = ox - side * (20 + (h % 7) * 10) * age + ((h % 11) - 5) * 6 * age + Math.sin(age * 14 + n) * 1.5;
        const y = BAR + 4 - (95 + (hash(n + 400) % 70)) * age + 85 * age * age;
        const flip = (Math.floor(age * 12) + n) & 1;
        rect(ctx, n % 4 === 0 ? '#ff7aa8' : n % 2 ? accent : LIGHT, pixel(x), pixel(y), flip ? 1.5 : 1, flip ? 1 : 1.5);
      }
      for (let n = 0; n < 22; n++) {
        rect(
          ctx,
          n % 2 ? accent : LIGHT,
          pixel(((n * 73) % W) + Math.sin(age * 6 + n) * 4),
          pixel(46 + age * (30 + (n % 4) * 12) + ((n * 17) % 20)),
          1.5,
          1
        );
      }
    }
    // The plate sits above the net that was scored in, clear of the scoreboard and visible in the small frame.
    const slide = reduced ? 0 : pixel(Math.max(0, 1 - age / 0.12) * -16 + (Math.max(0, age - 0.7) / 0.15) * -16);
    const x0 = side < 0 ? 18 : W - 62,
      y0 = 54 + slide;
    rect(ctx, '#06091880', x0 + 1, y0 + 1.5, 44, 13);
    rect(ctx, '#1c233b', x0, y0, 44, 13);
    rect(ctx, '#0e1224', x0, y0 + 12, 44, 1);
    rect(ctx, accent, x0, y0, 44, 1);
    if (!reduced) {
      const sweep = x0 + ((age * 150) % 60) - 8,
        left = pixel(Math.max(x0, sweep)),
        right = pixel(Math.min(x0 + 44, sweep + 4));
      if (right > left) {
        ctx.globalAlpha = 0.3;
        rect(ctx, accent, left, y0 + 1, right - left, 11);
        ctx.globalAlpha = 1;
      }
    }
    text(ctx, 'GOAL!', '#0a0d1c', x0 + 22.5, y0 + 7.5, 1);
    text(ctx, 'GOAL!', !reduced && Math.floor(age * 5) & 1 ? LIGHT : accent, x0 + 22, y0 + 7, 1);
  }
}

export function draw(
  ctx: Ctx,
  s: State,
  backdrop: HTMLCanvasElement,
  atlas: HTMLImageElement | null,
  reduced: boolean
) {
  latch(s);
  shake(s, reduced);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(backdrop, 0, 0);
  if (shakeX || shakeY) ctx.drawImage(backdrop, shakeX, shakeY);
  if (!reduced && s.goal > 0) {
    const age = MATCH.celebration - s.goal;
    // Only the fan rows hop; the sign, concourse and railing stay put. Bands split at x=80 and x=160, clear of the banners.
    for (let band = 0; band < 3; band++) {
      if ((Math.floor(age * 14) + band) & 1) {
        ctx.drawImage(backdrop, band * 160, 90, 160, 19, band * 160 + shakeX, 88 + shakeY, 160, 19);
        ctx.drawImage(backdrop, band * 160, 120, 160, 13, band * 160 + shakeX, 118 + shakeY, 160, 13);
      }
    }
  }
  ctx.setTransform(SCALE, 0, 0, SCALE, shakeX, shakeY);
  if (!reduced) life(ctx, s);
  const age = s.goal > 0 ? MATCH.celebration - s.goal : 0;
  const hopP = !reduced && s.goal > 0 && s.last > 0 ? hop(age) : 0;
  const hopC = !reduced && s.goal > 0 && s.last < 0 ? hop(age) : 0;
  shadow(ctx, s.p.x, GROUND - s.p.y + hopP, 8);
  shadow(ctx, s.c.x, GROUND - s.c.y + hopC, 8);
  shadow(ctx, s.b.x, GROUND - s.b.y, BALL);
  if (!reduced) {
    playerDust(ctx, s.p);
    playerDust(ctx, s.c);
  }
  sprite(ctx, atlas, s.c, s, true, hopC);
  sprite(ctx, atlas, s.p, s, false, hopP);
  football(ctx, s, reduced);
  netMesh(ctx, -1, s, reduced);
  netMesh(ctx, 1, s, reduced);
  effects(ctx, s, reduced);
}
