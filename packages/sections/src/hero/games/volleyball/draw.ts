import { GROUND, H, NET_TOP, NET_X, W } from './config';
import { pose, type Player, type State } from './rules';
import sprites from './sprites';

/** The game is 240 x 120 pixels. The canvas is twice that, the size the art is cut at. */
export const SCALE = 2;
/** The art is in ./art.ts. Until it loads, the beach is a flat colour and the players are not drawn. */
export type Art = { players: HTMLImageElement; props: HTMLImageElement };
type Rect = number[];

/** The beach photo for the theme, with the net drawn on top. Drawn once per theme into an offscreen canvas. */
export function beach(g: CanvasRenderingContext2D, scene: HTMLImageElement | null, dark: boolean) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = false;
  if (scene) g.drawImage(scene, 0, 0, W * SCALE, H * SCALE);
  else {
    g.fillStyle = dark ? '#1e1e2e' : '#89dceb';
    g.fillRect(0, 0, W * SCALE, H * SCALE);
  }
  g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const ink = '#11111b',
    gold = '#e9b64f',
    shade = '#b07f2a';

  // The post, from the sand up past the top of the net, with a cap and a foot.
  px(NET_X - 1.5, NET_TOP - 5, 3, GROUND - NET_TOP + 6, ink);
  px(NET_X - 1, NET_TOP - 4.5, 2, GROUND - NET_TOP + 4.5, gold);
  px(NET_X + 0.5, NET_TOP - 4.5, 0.5, GROUND - NET_TOP + 4.5, shade);
  px(NET_X - 2, NET_TOP - 6, 4, 2, ink);
  px(NET_X - 2.5, GROUND - 1, 5, 3, ink);
  px(NET_X - 2, GROUND - 0.5, 4, 2, '#585b70');

  // The net hangs off the post, seen a little from the side: a white band on top, a mesh, a band below.
  const top = NET_TOP,
    depth = 22,
    half = 4;
  g.globalAlpha = 0.85;
  for (let y = top + 3; y < top + depth; y += 2.5) px(NET_X - half, y, half * 2, 0.5, ink);
  for (let x = NET_X - half; x <= NET_X + half; x += 2) px(x, top, 0.5, depth, ink);
  g.globalAlpha = 1;
  px(NET_X - half - 0.5, top - 0.5, half * 2 + 1, 2.5, ink);
  px(NET_X - half, top, half * 2, 1.5, '#f5f5f5');
  px(NET_X - half, top + depth, half * 2, 1, '#f5f5f5');
}

const poseIndex = Object.fromEntries(sprites.poses.map((name, i) => [name, i]));

function frameOf(s: State, o: Player, still: boolean) {
  const p = pose(o);
  if (s.rally > 0 && o.side === s.last && (p === 'idle' || p === 'run')) return 'cheer';
  // Two run frames, swapped about five times a second at full speed.
  if (p === 'run') return !still && Math.floor(o.stride / 3) % 2 ? 'runB' : 'runA';
  return p;
}

/** Draws `rect` from `image` with its anchor at canvas point (x, y), flipped when it faces left. */
function sprite(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  rect: Rect,
  x: number,
  y: number,
  flip = false
) {
  const [sx = 0, sy = 0, w = 0, h = 0, ax = w / 2] = rect;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(image, sx, sy, w, h, -ax, -h, w, h);
  ctx.restore();
}

function shadow(ctx: CanvasRenderingContext2D, x: number, width: number) {
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#11111b';
  ctx.beginPath();
  ctx.ellipse(x * SCALE, GROUND * SCALE + 1, width, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function draw(
  ctx: CanvasRenderingContext2D,
  s: State,
  backdrop: HTMLCanvasElement,
  art: Art | null,
  still: boolean
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(backdrop, 0, 0);
  const { b } = s;

  // Shadows shrink with height, so you can read where the ball comes down.
  shadow(ctx, s.p.x, Math.max(6, 14 - (GROUND - s.p.y) / 4));
  shadow(ctx, s.c.x, Math.max(6, 14 - (GROUND - s.c.y) / 4));
  shadow(ctx, b.x, Math.max(3, 9 - (GROUND - b.y) / 10));
  if (!art) return;

  const puffs = sprites.puff;
  for (const d of s.dust) {
    const rect = puffs[Math.min(puffs.length - 1, Math.floor(d.age / 0.15))]!;
    sprite(ctx, art.props, rect, d.x * SCALE, GROUND * SCALE + 3);
  }

  for (const [o, rects] of [
    [s.p, sprites.you],
    [s.c, sprites.cpu]
  ] as const) {
    sprite(ctx, art.players, rects[poseIndex[frameOf(s, o, still)] ?? 0]!, o.x * SCALE, o.y * SCALE, o.dir < 0);
  }

  // The ball turns through four frames as it spins.
  const turn = ((b.angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const ball =
    sprites.ball[still ? 0 : Math.floor((turn / (2 * Math.PI)) * sprites.ball.length) % sprites.ball.length]!;
  sprite(ctx, art.props, ball, b.x * SCALE, b.y * SCALE + (ball[3] ?? 0) / 2);

  // A spark where a hand meets the ball. A spike gets the big burst.
  const age = s.impact.age;
  if (age < 0.18 && !still) {
    const rect = sprites.spark[s.impact.spike ? 1 : Math.min(2, Math.floor(age / 0.06))]!;
    sprite(ctx, art.props, rect, s.impact.x * SCALE, s.impact.y * SCALE + (rect[3] ?? 0) / 2);
  }
}
