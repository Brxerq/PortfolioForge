import { AIMS, BOWL, FIELDING, H, HOME, OVAL, PITCH, SWING, W } from './config';
import { ballAt, cue, project, runner, toWorld, won, type State } from './rules';
import manifest from './sprites';

/** The game is 240 x 120 pixels. The canvas is 4x that (960 x 480), so full-size art shrinks without losing detail. */
export const SCALE = 4;
type G = CanvasRenderingContext2D;
type Rect = number[];
type Who = 'batter' | 'bowler' | 'fielder' | 'keeper' | 'umpire';
/**
 * Where each pose is in the sprite sheet (sprites.ts). Everything is optional: with no art
 * the whole game is drawn in code, and a sheet that is missing a pose falls back to code by itself.
 * A rect is [x, y, w, h, anchor x, anchor y] in sprites.png. `tall` is how many pixels a standing
 * figure is in its sheet. Art for another camera (no `view: 'keeper'`) is ignored.
 */
type Atlas = {
  view?: string;
  tall?: Partial<Record<Who, number>>;
  batter?: Record<string, Rect>;
  bowler?: Record<string, Rect>;
  fielder?: Record<string, Rect>;
  keeper?: Record<string, Rect>;
  umpire?: Record<string, Rect>;
};
const atlas: Atlas = manifest;
const ours = atlas.view === 'keeper';
const POSES: Record<Who, string[]> = {
  batter: [
    'stance',
    'lift',
    'drive',
    'loft',
    'pull',
    'follow',
    'leave',
    'bowled',
    'celebrate',
    'nonStriker',
    'runAway1',
    'runAway2',
    'runToward1',
    'runToward2'
  ],
  bowler: ['idle', 'run1', 'run2', 'run3', 'run4', 'gather', 'deliver', 'follow', 'appeal', 'celebrate'],
  fielder: [
    'ready',
    'run1',
    'run2',
    'run3',
    'run4',
    'dive1',
    'dive2',
    'pickup',
    'catch',
    'throw',
    'follow',
    'celebrate'
  ],
  keeper: ['crouch', 'receive', 'catch', 'appeal', 'throw', 'stand'],
  umpire: ['idle', 'four', 'six', 'out', 'wide']
};
/** A character's sheet is used only when it has every pose: half a sheet would mix two styles. */
const sheet = (who: Who) =>
  ours && atlas.tall?.[who] && POSES[who].every((pose) => atlas[who]?.[pose]) ? atlas[who]! : null;
const SHEET = {
  batter: sheet('batter'),
  bowler: sheet('bowler'),
  fielder: sheet('fielder'),
  keeper: sheet('keeper'),
  umpire: sheet('umpire')
};

const INK = '#11111b',
  WHITE = '#f5f5f5',
  SKIN = '#f2cdcd',
  WOOD = '#f9e2af';
const CROWD = ['#7f849c', '#9399b2', '#bac2de', '#b4befe'];
const SCENE = {
  dusk: {
    sky: ['#181825', '#1e1e2e', '#2a2b3d', '#45385a'],
    stand: ['#1e1e2e', '#252537', '#2c2c40'],
    roof: '#11111b',
    crowd: 0.55,
    board: ['#89b4fa', '#f38ba8', '#a6e3a1', '#fab387'],
    boardAlpha: 0.6,
    grass: ['#315b46', '#2b513e'],
    strip: '#c4a276',
    stripEdge: '#8d7558',
    lamp: '#f9e2af',
    pole: '#585b70'
  },
  day: {
    sky: ['#74c7ec', '#89dceb', '#9fe3ee', '#c4eef4'],
    stand: ['#9399b2', '#a6adc8', '#bac2de'],
    roof: '#585b70',
    crowd: 0.9,
    board: ['#89b4fa', '#f38ba8', '#a6e3a1', '#fab387'],
    boardAlpha: 1,
    grass: ['#75ad70', '#6ba167'],
    strip: '#ecd7a5',
    stripEdge: '#bd9e6c',
    lamp: '#cdd6f4',
    pole: '#6c7086'
  }
};
/** A standing figure is this many pixels tall for each pixel a metre takes: a little more than life, so far fielders still read. */
const TALL = 2.3;
/** The edge of the ground as screen points, `m` times the size of the rope. The near end is below the screen. */
function oval(m: number, step = 0.03) {
  const out: { x: number; y: number }[] = [];
  for (let a = -Math.PI; a <= Math.PI; a += step)
    out.push(project(Math.sin(a) * m * OVAL.a, OVAL.cy + Math.cos(a) * m * OVAL.b));
  return out;
}
function trace(g: G, points: { x: number; y: number }[]) {
  g.beginPath();
  points.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.closePath();
}

/** The stadium for the theme, seen from behind the stumps. Drawn once per theme into an offscreen canvas. */
export function stadium(g: G, scene: HTMLImageElement | null, dark: boolean) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = false;
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  if (scene) g.drawImage(scene, 0, 0, W * SCALE, H * SCALE);
  g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  const c = dark ? SCENE.dusk : SCENE.day;
  if (!scene) {
    c.sky.forEach((color, i) => px(0, i * 3, W, 3, color));
    if (dark) for (let i = 0; i < 14; i++) px((i * 97) % W, (i * 41) % 9, 0.5, 0.5, '#cdd6f4');
    else
      for (const [x, y, w] of [
        [52, 3, 22],
        [150, 2, 28]
      ] as const) {
        px(x, y, w, 2, WHITE);
        px(x + 4, y - 1, w - 9, 1, WHITE);
      }

    // The stands go all the way round: a roof, then tiers of crowd down both sides of the ground.
    px(0, 10, W, 2, c.roof);
    for (let y = 12, i = 0; y < H; y += 9, i++) px(0, y, W, 9, c.stand[i % c.stand.length]!);
    g.globalAlpha = c.crowd;
    for (let y = 14; y < H; y += 4) {
      for (let x = y % 8 ? 1 : 3; x < W; x += 5) {
        const n = (x * 7 + y * 11) % 17;
        if (n % 5) {
          px(x + 0.5, y, 1, 1, c.stand[2]!);
          px(x, y + 1, 2, 1, CROWD[n % CROWD.length]!);
        }
      }
    }
    g.globalAlpha = 1;

    // Floodlights: lit at dusk, with a glow.
    for (const x of [24, W - 24]) {
      px(x - 0.5, 6, 1.5, 12, c.pole);
      px(x - 5, 1, 10.5, 6, INK);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) px(x - 4 + i * 3, 2 + j * 2.5, 2, 1.5, c.lamp);
      if (!dark) continue;
      const glow = g.createRadialGradient(x, 4, 2, x, 4, 28);
      glow.addColorStop(0, '#f9e2af55');
      glow.addColorStop(1, '#f9e2af00');
      px(x - 28, 0, 56, 32, glow as unknown as string);
    }

    // Curved mowing bands share the oval's perspective. All of this is cached in the backdrop.
    trace(g, oval(1.09));
    g.fillStyle = INK;
    g.fill();
    g.globalAlpha = c.boardAlpha;
    oval(1.07, 0.02).forEach((p, i) => px(p.x - 1, p.y - 1, 2.5, 2.5, c.board[Math.floor(i / 8) % c.board.length]!));
    g.globalAlpha = 1;
    for (let i = 0; i < 10; i++) {
      trace(g, oval(1.03 - i * 0.105));
      g.fillStyle = c.grass[i % 2]!;
      g.fill();
    }
  }
  // Kept in the cached backdrop even when a painted ground is supplied.
  const screen = project(0, 48);
  px(screen.x - 12, screen.y - 9, 24, 10, INK);
  px(screen.x - 11, screen.y - 8, 22, 8, dark ? '#bac2de' : '#eff1f5');
  for (let x = -8; x <= 8; x += 4) px(screen.x + x, screen.y - 8, 0.5, 8, '#9ca0b0');
  px(screen.x - 10, screen.y + 1, 2, 2, '#45475a');
  px(screen.x + 8, screen.y + 1, 2, 2, '#45475a');
  // The marks the game needs are drawn over art too, so they are always where the rules have them:
  // the inner ring, the boundary rope, the pitch, and the creases.
  g.globalAlpha = 0.3;
  for (const p of oval(0.5, 0.09)) px(p.x - 0.5, p.y - 0.5, 1, 1, WHITE);
  g.globalAlpha = 1;
  oval(1, 0.02).forEach((p, i) => px(p.x - 0.75, p.y - 0.75, 1.5, 1.5, i % 4 === 3 ? '#f38ba8' : WHITE));
  const strip = (half: number, from: number, to: number, color: string) => {
    trace(g, [project(-half, from), project(half, from), project(half, to), project(-half, to)]);
    g.fillStyle = color;
    g.fill();
  };
  strip(PITCH.half + 0.15, -1.9, PITCH.length + 1.9, c.stripEdge);
  strip(PITCH.half, -1.8, PITCH.length + 1.8, c.strip);
  g.globalAlpha = 0.85;
  for (const [y, half] of [
    [0, PITCH.half],
    [PITCH.stumps, 1.3],
    [PITCH.length, PITCH.half],
    [PITCH.farStumps, 1.3]
  ] as const) {
    const a = project(-half, y),
      b = project(half, y);
    px(a.x, a.y - 0.5, b.x - a.x, a.k > 8 ? 1 : 0.5, WHITE);
  }
  g.globalAlpha = 1;
}

/** One coloured box of a code-drawn shape: [x, y, w, h, colour]. Each shape gets a dark outline around the whole of it. */
type Box = [number, number, number, number, string];
const snap = (v: number) => Math.round(v * 2) / 2;
/** A thick pixel line from (x0, y0) to (x1, y1). */
function bar(out: Box[], x0: number, y0: number, x1: number, y1: number, w: number, color: string) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
  for (let i = 0; i <= n; i++)
    out.push([x0 + ((x1 - x0) * i) / n - w / 2, y0 + ((y1 - y0) * i) / n - w / 2, w, w, color]);
}
/** Paints the boxes `f` times their size at game point (x, y): first the outline, then the colours. `detail` boxes get no outline. */
function paint(ctx: G, x: number, y: number, f: number, boxes: Box[], detail: Box[] = []) {
  ctx.save();
  ctx.translate(Math.round(x * SCALE), Math.round(y * SCALE));
  ctx.scale(SCALE, SCALE);
  const fit = ([bx, by, w, h, color]: Box): Box => {
    const left = snap(bx * f),
      top = snap(by * f);
    return [left, top, Math.max(0.5, snap((bx + w) * f) - left), Math.max(0.5, snap((by + h) * f) - top), color];
  };
  const all = boxes.map(fit);
  ctx.fillStyle = INK;
  for (const [bx, by, w, h] of all) ctx.fillRect(bx - 0.5, by - 0.5, w + 1, h + 1);
  for (const [bx, by, w, h, color] of [...all, ...detail.map(fit)]) {
    ctx.fillStyle = color;
    ctx.fillRect(bx, by, w, h);
  }
  ctx.restore();
}
/** Draws `rect` from the atlas `scale` times its size, with its anchor at game point (x, y). */
function sprite(ctx: G, image: HTMLImageElement, rect: Rect, x: number, y: number, scale: number, flip = false) {
  const [sx = 0, sy = 0, w = 0, h = 0, ax = w / 2, ay = h] = rect;
  ctx.save();
  ctx.translate(Math.round(x * SCALE), Math.round(y * SCALE));
  ctx.scale(flip ? -scale : scale, scale);
  // The art is full size, so shrinking it smoothly keeps outlines that nearest-pixel would drop.
  ctx.imageSmoothingEnabled = scale !== 1;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, sx, sy, w, h, -ax, -ay, w, h);
  ctx.restore();
}
function shadow(ctx: G, x: number, y: number, width: number) {
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = INK;
  ctx.fillRect(Math.round((x - width / 2) * SCALE), Math.round(y * SCALE), Math.round(width * SCALE), SCALE);
  ctx.globalAlpha = 1;
}

/**
 * The batter from behind, 24 units tall, feet at (0, 0). The bat goes from the hands (hx, hy)
 * at `theta` degrees, clockwise from straight up.
 */
function batterBoxes(pose: string, hx: number, hy: number, theta: number, front = false, id = 0): [Box[], Box[]] {
  const out: Box[] = [],
    detail: Box[] = [],
    shirt = id ? '#b4befe' : '#89b4fa',
    pad = '#eff1f5';
  const run = pose.startsWith('run'),
    step = run ? (pose.endsWith('1') ? 1 : -1) : 0;
  for (const side of [-1, 1]) {
    const kneeX = side * (run ? 3.5 : 2),
      footX = side * (run ? 4.5 : 3),
      lift = step * side > 0 ? 3 : 0;
    bar(out, side * 1.5, -10, kneeX, -6 - lift, 2.5, '#cdd6f4');
    bar(out, kneeX, -6 - lift, footX, -1 - lift, 3, pad);
    out.push([footX - 1.5, -1 - lift, 3.5, 1, '#45475a']);
    detail.push([kneeX - 1.5, -5 - lift, 3, 0.5, '#9ca0b0'], [kneeX - 0.5, -6 - lift, 0.5, 3, '#bcc0cc']);
  }
  out.push([-3, -11, 6, 2, '#dce0e8'], [-3.5, -17, 7, 6, shirt], [-4, -18, 8, 2, shirt], [-1, -20, 2, 2, SKIN]);
  const head = pose === 'bowled' ? 1.5 : 0;
  out.push([-2.5, -24 + head, 5, 5, SKIN], [-3, -24 + head, 6, 3, '#313244'], [-2, -25 + head, 4, 1, '#313244']);
  detail.push(
    [-2, -24 + head, 4, 0.5, id ? '#b4befe' : '#74c7ec'],
    [-3, -16, 1.5, 5, '#6a8fd4'],
    [-2.5, -11, 5, 0.5, '#45475a']
  );
  if (front)
    detail.push(
      [-2.5, -21 + head, 5, 0.5, '#9ca0b0'],
      [-2, -20 + head, 4, 0.5, '#9ca0b0'],
      [-1.5, -22 + head, 0.5, 0.5, INK],
      [1, -22 + head, 0.5, 0.5, INK]
    );
  else detail.push([2.5, -22 + head, 1, 2, '#9ca0b0'], [2, -21 + head, 1, 1, SKIN]);
  const a = (theta * Math.PI) / 180,
    dx = Math.sin(a),
    dy = -Math.cos(a);
  bar(out, -3.5, -17, -4, -13, 2, shirt);
  bar(out, -4, -13, hx - 1, hy, 1.5, SKIN);
  bar(out, 3.5, -17, 5, -14, 2, shirt);
  bar(out, 5, -14, hx + 1, hy, 1.5, SKIN);
  if (pose === 'celebrate') bar(out, -4, -17, -6, -23, 1.5, shirt);
  bar(out, hx, hy, hx + dx * 3, hy + dy * 3, 1, '#585b70');
  bar(out, hx + dx * 3.5, hy + dy * 3.5, hx + dx * 11, hy + dy * 11, 2, WOOD);
  out.push([hx - 2, hy - 1, 2, 2, WHITE], [hx + 0.5, hy - 1, 2, 2, WHITE]);
  detail.push([hx - 1.5, hy - 0.5, 1, 0.5, '#9ca0b0'], [hx + 1, hy - 0.5, 1, 0.5, '#9ca0b0']);
  return [out, detail];
}
/** Jointed front-view figures share proportions; equipment and poses belong to each role. */
function fielderBoxes(pose: string, who: Who): [Box[], Box[]] {
  const out: Box[] = [],
    detail: Box[] = [],
    keeper = who === 'keeper',
    umpire = who === 'umpire';
  const shirt = umpire ? '#eff1f5' : '#f38ba8',
    leg = umpire ? '#313244' : '#cdd6f4';
  if (pose.startsWith('dive')) {
    bar(out, -5, -5, 4, -7, 4, shirt);
    bar(out, -5, -5, -12, -2, 2.5, leg);
    bar(out, -6, -5, -14, -6, 2.5, leg);
    out.push([5, -10, 4, 4, SKIN], [5, -11, 4, 1.5, '#313244']);
    bar(out, 2, -7, 12, pose === 'dive1' ? -10 : -5, 1.5, SKIN);
    return [out, detail];
  }
  const crouch = keeper && pose === 'crouch' ? 6 : pose === 'ready' || pose === 'pickup' || pose === 'receive' ? 3 : 0;
  const cycle = pose.startsWith('run') ? Number(pose.slice(-1)) : 0;
  const step = cycle ? [0, 1, 0, -1][(cycle - 1) % 4]! : 0;
  const jump = pose === 'gather' ? 3 : 0,
    hipY = -10 + crouch / 2 - jump;
  for (const side of [-1, 1]) {
    const kneeX = side * (crouch ? 4 : 2.5) + step * 1.5,
      kneeY = -5 - (step * side > 0 ? 2 : 0) - jump;
    const footX = side * (crouch ? 5 : 2.5) - step * 2,
      footY = -(step * side < 0 ? 2 : 0) - jump;
    bar(out, side * 1.5, hipY, kneeX, kneeY, 2.5, leg);
    bar(out, kneeX, kneeY, footX, footY - 1, keeper ? 3 : 2, keeper ? WHITE : leg);
    out.push([footX - 1.5, footY - 1, 3.5, 1, '#45475a']);
  }
  out.push([-3, -18 + crouch - jump, 6, 8 - crouch / 2, shirt], [-4, -18 + crouch - jump, 8, 2.5, shirt]);
  detail.push([-3, -16 + crouch - jump, 1.5, 5, umpire ? '#bac2de' : '#c56a86']);
  const headY = -24 + crouch - jump;
  out.push(
    [-2, headY + 1, 4, 4, SKIN],
    [-2.5, headY + 2, 0.5, 1.5, SKIN],
    [2, headY + 2, 0.5, 1.5, SKIN],
    [-1.5, headY + 5, 3, 0.5, SKIN],
    [-2, headY, 4, 1.5, keeper ? '#313244' : '#45475a']
  );
  detail.push([-1.5, headY + 3, 0.5, 0.5, INK], [1, headY + 3, 0.5, 0.5, INK]);
  if (keeper) out.push([-3, headY, 6, 3, '#313244']);
  if (umpire) out.push([-4, headY + 1, 8, 1, WHITE], [-2.5, headY - 1, 5, 2, WHITE]);
  else if (who === 'bowler') detail.push([-2.5, headY + 1, 5, 0.5, '#fab387']);
  const shoulder = -17 + crouch - jump;
  let hands: [number, number, number, number] = [-5 - step, -12 + crouch, 5 + step, -12 + crouch];
  if (['catch', 'appeal', 'celebrate', 'six'].includes(pose)) hands = [-3, -27, 3, -27];
  else if (pose === 'deliver' || pose === 'out') hands = [-5, -12, 2.5, -28];
  else if (pose === 'gather') hands = [-3, -25, 5, -20];
  else if (pose === 'throw') hands = [-4, -14, 6, -25];
  else if (pose === 'follow') hands = [-5, -11, -2, -10];
  else if (pose === 'four') hands = [-4, -12, 9, -17];
  else if (pose === 'wide') hands = [-9, -17, 9, -17];
  else if (keeper || pose === 'pickup') hands = [-3, -8 + crouch, 3, -8 + crouch];
  for (const [side, hx, hy] of [
    [-1, hands[0], hands[1]],
    [1, hands[2], hands[3]]
  ] as const) {
    const elbowX = side * 5,
      elbowY = (shoulder + hy) / 2;
    bar(out, side * 3, shoulder, elbowX, elbowY, 2, shirt);
    bar(out, elbowX, elbowY, hx, hy, 1.5, SKIN);
    if (keeper) out.push([hx - 1.5, hy - 1, 3, 2.5, '#a6e3a1']);
  }
  if (pose === 'out') detail.push([2, -29, 0.5, 2, SKIN]);
  return [out, detail];
}

/** Draws one person with the feet at world point (x, y): the art when its sheet is whole, the code-drawn figure otherwise. */
function person(
  ctx: G,
  art: HTMLImageElement | null,
  who: Who,
  pose: string,
  x: number,
  y: number,
  flip = false,
  bat: [number, number, number] = [3, -11, 170],
  front = false,
  id = 0
) {
  const at = project(x, y),
    tall = TALL * at.k,
    rects = art ? SHEET[who] : null;
  shadow(ctx, at.x, at.y - 0.5, tall * 0.4);
  if (art && rects) {
    // Art that is within a few per cent of its own size is drawn pixel for pixel.
    const scale = (tall * SCALE) / atlas.tall![who]!;
    return sprite(ctx, art, rects[pose]!, at.x, at.y, Math.abs(scale - 1) < 0.08 ? 1 : scale, flip);
  }
  const [boxes, detail] = who === 'batter' ? batterBoxes(pose, ...bat, front, id) : fielderBoxes(pose, who);
  const mirror = (b: Box): Box => [-b[0] - b[2], b[1], b[2], b[3], b[4]];
  paint(
    ctx,
    at.x,
    at.y,
    tall / 24,
    flip && who === 'fielder' ? boxes.map(mirror) : boxes,
    flip && who === 'fielder' ? detail.map(mirror) : detail
  );
}

/** The batter's pose, whether the art is flipped, and for the code-drawn figure where the hands are and how the bat points. */
function batting(s: State, running: boolean): [string, boolean, [number, number, number]] {
  const done = s.phase === 'shot' || s.phase === 'over',
    sw = s.bat.swing,
    turn = AIMS[s.bat.aim + 2]! * 0.8;
  if (s.over && won(s)) return ['celebrate', false, [5, -21, 15]];
  if (done && s.result?.out) return ['bowled', false, [3, -11, 170]];
  if (done && s.result && s.result.runs >= 4 && s.impact.age > 0.5) return ['celebrate', false, [5, -21, 15]];
  if (running) return ['runAway' + (1 + (Math.floor(runner(s).p * 4) % 2)), false, [4, -12, 150]];
  if (sw >= 0 && sw < SWING.contact) {
    const k = sw / SWING.contact;
    return ['lift', false, [4 - 2 * k, -14 + 4 * k, 30 + 150 * k]];
  }
  if (sw >= 0) {
    // The follow-through ends with the bat pointing where the shot was aimed: round the left for a pull, back up the right for a cut.
    const k = Math.min(1, ((sw - SWING.contact) / (SWING.duration - SWING.contact)) * 1.6),
      to = turn > 0 ? turn : 360 + turn;
    const name = sw > SWING.duration - 0.08 ? 'follow' : s.bat.loft ? 'loft' : s.bat.aim ? 'pull' : 'drive';
    return [
      name,
      s.bat.aim > 0,
      [2 + (Math.sin((turn * Math.PI) / 180) * 3 - 2) * k, -10 - (s.bat.loft ? 9 : 5) * k, 180 + (to - 180) * k]
    ];
  }
  if (done && s.result && !s.result.hit) return ['leave', false, [4, -16, 10]];
  if (s.phase === 'flight' || (s.phase === 'runup' && s.bowler.arm > 0)) return ['lift', false, [4, -14, 30]];
  return ['stance', false, [3, -11, 170]];
}

/** Three stumps with two bails at world y. `age` is the time since they were hit: the middle stump falls and the bails fly. */
function stumps(ctx: G, y: number, age: number) {
  const at = project(0, y),
    hit = age !== Infinity,
    out: Box[] = [],
    top = -8;
  for (const x of [-2.5, 1.5]) out.push([x, top, 1, 8, WOOD]);
  if (!hit) out.push([-0.5, top, 1, 8, WOOD], [-2.5, top - 1, 2.5, 1, '#fab387'], [0, top - 1, 2.5, 1, '#fab387']);
  else {
    const t = Math.min(age, 0.5);
    bar(out, 0, 0, Math.min(1, t / 0.15) * 4, top + 3, 1, WOOD);
    for (const [vx, vy, sx] of [
      [-30, -60, -2.5],
      [24, -75, 0]
    ] as const)
      out.push([sx + vx * t, Math.min(-1, top - 1 + vy * t + 170 * t * t), 2.5, 1, '#fab387']);
  }
  paint(ctx, at.x, at.y, at.k / 10.75, out);
}

const TINT: Record<string, string> = { SIX: '#f9e2af', FOUR: '#89b4fa', 'Dot ball': '#bac2de', 'Wide +1': '#89dceb' };
/** The result of the ball on a dark plate: a boundary big and green, a wicket red. */
function banner(ctx: G, text: string) {
  // Laid out in a 480 x 240 frame (B = 2) and scaled up to the canvas, so the plate keeps its proportions.
  const B = 2;
  ctx.save();
  ctx.setTransform(SCALE / B, 0, 0, SCALE / B, 0, 0);
  const wicket = text.startsWith('OUT'),
    big = text === 'SIX' || text === 'FOUR' || wicket;
  const color = TINT[text] ?? (wicket ? '#f38ba8' : '#f9e2af');
  ctx.font = '900 ' + (big ? 15 : 9) * B + 'px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = wicket ? 'OUT' : text.toUpperCase(),
    w = Math.ceil(ctx.measureText(label).width / 2) * 2 + (big ? 48 : 20),
    h = (big ? 24 : 15) * B;
  const x = (W * B - w) / 2,
    y = 34 * B - h / 2;
  ctx.fillStyle = INK;
  ctx.fillRect(x - 2, y - 2, w + 4, h + 8);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h + 4);
  ctx.fillStyle = '#1e1e2e';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = color;
  ctx.fillRect(x + 4, y + 4, 3, h - 8);
  ctx.fillRect(x + w - 7, y + 4, 3, h - 8);
  ctx.fillText(label, (W * B) / 2, y + h / 2 - (big ? 4 : 0));
  if (big) {
    ctx.font = '700 ' + 5 * B + 'px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      wicket ? text.replace('OUT - ', '').toUpperCase() : text === 'SIX' ? 'OVER THE ROPE' : 'BOUNDARY',
      (W * B) / 2,
      y + h - 8
    );
  }
  ctx.restore();
}

/** `words` shows the result of each ball; the demo leaves it out, so nothing sits under the Play button. */
export function draw(
  ctx: G,
  s: State,
  backdrop: HTMLCanvasElement,
  art: HTMLImageElement | null,
  still: boolean,
  words = true
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(backdrop, 0, 0);
  const { ball: b, plan } = s,
    done = s.phase === 'shot' || s.phase === 'over',
    out = done && !!s.result?.out;
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x * SCALE), Math.round(y * SCALE), Math.round(w * SCALE), Math.round(h * SCALE));
  };

  // A few spectators lift their arms; the full crowd remains in the cached backdrop.
  if (!still && s.phase === 'shot' && s.result && (s.result.runs >= 4 || out)) {
    for (let i = 0; i < 14; i++) {
      const a = -1.25 + (i * 2.5) / 13,
        p = project(Math.sin(a) * OVAL.a * 1.13, OVAL.cy + Math.cos(a) * OVAL.b * 1.13);
      const lift = (Math.floor(s.t * 5) + i) % 2;
      px(p.x - 0.5, p.y - 2, 1, 1.5, i % 3 ? '#bac2de' : '#f9e2af');
      px(p.x - 1.5, p.y - 2 - lift, 0.5, 1.5, '#cdd6f4');
      px(p.x + 1, p.y - 2 - lift, 0.5, 1.5, '#cdd6f4');
    }
  }

  // A short trail follows the actual planned path, without another mutable history or clock.
  if (!still && plan && s.playT < plan.at && (plan.loft || plan.v0 > 1.25)) {
    for (let i = 4; i > 0; i--) {
      const t = s.playT - i * 0.025;
      if (t < 0) continue;
      const point = ballAt(plan, t),
        world = toWorld(point),
        p = project(world.x, world.y, point.h);
      ctx.globalAlpha = (5 - i) / 10;
      px(p.x - 0.5, p.y - 0.5, 1, 1, '#f9e2af');
    }
    ctx.globalAlpha = 1;
  }

  // The aim: a line of marks on the grass from the bat, with an arrow head, until the swing.
  if (s.bat.swing < 0 && (s.phase === 'wait' || s.phase === 'runup' || s.phase === 'flight')) {
    const a = (AIMS[s.bat.aim + 2]! * Math.PI) / 180,
      at = (r: number, side = 0) => {
        const w = toWorld({
          u: HOME.u + Math.sin(a) * r + Math.cos(a) * side,
          v: HOME.v + Math.cos(a) * r - Math.sin(a) * side
        });
        return project(w.x, w.y);
      };
    const head = [-0.05, -0.025, 0, 0.025, 0.05].map((side) => at(0.66 - Math.abs(side) * 1.4, side));
    for (let r = 0.14; r < 0.62; r += 0.06) {
      const p = at(r);
      px(p.x - 1.5, p.y - 1, 3, 2, INK);
      px(p.x - 1, p.y - 0.5, 2, 1, WOOD);
    }
    for (const p of head) px(p.x - 1.5, p.y - 1.5, 3, 3, INK);
    for (const p of head) px(p.x - 1, p.y - 1, 2, 2, WOOD);
  }

  // The pitch mark: where this ball will bounce.
  if (cue(s)) {
    const p = project(s.line, s.pitch),
      pulse = still ? 0 : Math.floor(s.t * 6) % 2,
      w = Math.max(3, p.k * 0.7) + pulse;
    px(p.x - w / 2 - 0.5, p.y - 1.5, w + 1, 3, INK);
    px(p.x - w / 2, p.y - 1, w, 2, '#f38ba8');
    px(p.x - 0.5, p.y - 1, 1, 2, '#f5e0dc');
  }
  if (s.dust.age < 2) {
    const p = project(s.dust.x, s.dust.y);
    ctx.globalAlpha = Math.max(0, 0.6 - s.dust.age * 0.25);
    px(p.x - 1, p.y, 2, 0.5, '#6f543d');
    ctx.globalAlpha = 1;
  }
  if (s.dust.age < 0.3 && !still) {
    const p = project(s.dust.x, s.dust.y),
      k = s.dust.age / 0.3;
    ctx.globalAlpha = 1 - k;
    for (const [dx, dy] of [
      [-3, -1],
      [3, -1.5],
      [-1, -3],
      [1.5, -4]
    ] as const)
      px(p.x + dx * (0.5 + k) - 0.75, p.y + dy * (0.5 + k), 1.5, 1.5, '#e6d2a8');
    ctx.globalAlpha = 1;
  }

  // Everything that stands on the ground, far to near.
  const things: [number, () => void][] = [
    [PITCH.farStumps, () => stumps(ctx, PITCH.farStumps, Infinity)],
    [PITCH.stumps, () => stumps(ctx, PITCH.stumps, s.bails)]
  ];
  const stride = still ? 0 : Math.floor(s.t * 9) % 4;
  s.fielders.forEach((f, i) => {
    const w = toWorld(f),
      mine = plan?.by === i,
      to = mine ? Math.hypot(plan.u - f.u, plan.v - f.v) : 0;
    let pose = 'ready';
    if (out && i === 0 && !mine) pose = 'appeal';
    else if (mine && plan.end === 'caught' && s.playT >= plan.at - 0.15)
      pose = s.playT > plan.at + 0.9 ? 'follow' : s.playT > plan.at + 0.55 ? 'throw' : 'catch';
    else if (
      mine &&
      plan.end === 'fielded' &&
      s.playT >= plan.at + FIELDING.pick - 0.1 &&
      s.playT < plan.at + FIELDING.pick + 0.3
    )
      pose = 'throw';
    else if (mine && plan.end === 'fielded' && s.playT >= plan.at - 0.18 && s.playT < plan.at + 0.12)
      pose = still ? 'pickup' : s.playT < plan.at ? 'dive1' : 'dive2';
    else if (mine && plan.end === 'fielded' && s.playT >= plan.at + 0.12 && s.playT < plan.at + FIELDING.pick)
      pose = 'pickup';
    else if (mine && to > 0.01 && s.playT > FIELDING.react) pose = 'run' + (1 + stride);
    else if (mine && s.playT >= plan.at + FIELDING.pick) pose = 'follow';
    if (i > 0) return things.push([w.y, () => person(ctx, art, 'fielder', pose, w.x, w.y, !!plan && plan.u < f.u)]);
    // The bowler: the run-up, the arm coming over, the follow-through. Then he fields like the rest.
    const bowling = !plan && !done;
    if (s.phase === 'runup')
      pose =
        s.bowler.arm > 0.45
          ? 'deliver'
          : s.bowler.arm > 0
            ? 'gather'
            : 'run' + (1 + (still ? 0 : Math.floor(s.bowler.stride / 0.6) % 4));
    else if (s.phase === 'flight') pose = 'follow';
    else if (pose === 'ready' || pose === 'throw') pose = pose === 'throw' ? 'deliver' : 'idle';
    else if (pose === 'catch') pose = 'appeal';
    else if (pose.startsWith('dive') || pose === 'pickup') pose = 'follow';
    return things.push([
      bowling ? s.bowler.y : w.y,
      () => person(ctx, art, 'bowler', pose, bowling ? 0.5 : w.x, bowling ? s.bowler.y : w.y)
    ]);
  });
  for (const other of [false, true]) {
    const run = runner(s, other);
    let [pose, flip, bat] = batting(s, run.running);
    if (run.running) {
      pose = (run.away ? 'runAway' : 'runToward') + (1 + (still ? 0 : Math.floor(run.p * 6) % 2));
      bat = [4, -12, 150];
    } else if (other || run.p > 0) {
      pose = run.y > PITCH.length / 2 ? 'nonStriker' : 'stance';
      flip = false;
      bat = [3, -11, 170];
    }
    things.push([
      run.y,
      () =>
        person(
          ctx,
          art,
          'batter',
          pose,
          run.x,
          run.y,
          flip,
          bat,
          run.running ? !run.away : other && run.y > PITCH.length / 2,
          run.id
        )
    ]);
  }
  const signal =
    s.phase === 'shot' && s.result
      ? out
        ? 'out'
        : s.result.runs === 6
          ? 'six'
          : s.result.runs === 4
            ? 'four'
            : !s.result.legal
              ? 'wide'
              : 'idle'
      : 'idle';
  things.push([24, () => person(ctx, art, 'umpire', signal, -0.55, 24)]);
  const keeping =
    out && !plan && s.result?.hit ? 'catch' : out ? 'appeal' : s.phase === 'flight' && b.y < 3 ? 'receive' : 'crouch';
  things.push([-2.7, () => person(ctx, art, 'keeper', keeping, 0.25, -2.7)]);

  // The ball, with its shadow on the ground under it. It grows as it comes to the camera.
  const returning = plan?.end === 'caught' && s.playT > plan.at + 0.6;
  const k = returning ? Math.min(1, (s.playT - plan.at - 0.6) / 0.8) : 0;
  const back = returning ? toWorld({ u: plan.u + (HOME.u - plan.u) * k, v: plan.v + (HOME.v - plan.v) * k }) : b;
  const ball = returning ? { ...back, h: 1.3 + 2 * Math.sin(k * Math.PI) } : b;
  if (s.phase !== 'wait' && !b.gone && ball.y > PITCH.stumps - 2 && ball.y < BOWL.from + 60 && k < 1) {
    things.push([
      ball.y - 0.3,
      () => {
        const at = project(ball.x, ball.y, ball.h),
          ground = project(ball.x, ball.y),
          size = Math.max(1, snap(at.k * 0.28));
        if (at.x < -4 || at.x > W + 4 || at.y < -4) return;
        shadow(ctx, ground.x, ground.y - 0.5, Math.max(1, size * (1 - Math.min(0.5, ball.h / 15))));
        const turn = still ? 0 : Math.floor(Math.abs(b.spin) / 0.7) % 2,
          half = size / 2;
        const seam: Box = turn ? [-0.25, -half, 0.5, size, '#f5e0dc'] : [-half, -0.25, size, 0.5, '#f5e0dc'];
        paint(
          ctx,
          at.x,
          at.y,
          1,
          size > 2
            ? [
                [-half, -half + 0.5, size, size - 1, '#f38ba8'],
                [-half + 0.5, -half, size - 1, size, '#f38ba8']
              ]
            : [[-half, -half, size, size, '#f38ba8']],
          size > 2 ? [seam] : []
        );
      }
    ]);
  }
  things.sort((a, c) => c[0] - a[0]).forEach(([, show]) => show());

  // A spark where the bat meets the ball.
  if (s.impact.age < 0.15 && !still) {
    const { x, y } = project(s.impact.x, s.impact.y, s.impact.h),
      k = s.impact.age / 0.15,
      d = 2 + k * 5;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0.7, 0.7],
      [-0.7, 0.7],
      [0.7, -0.7],
      [-0.7, -0.7]
    ] as const)
      px(x + dx * d - 0.75, y + dy * d - 0.75, 1.5, 1.5, WOOD);
    px(x - 1, y - 1, 2, 2, WHITE);
  }

  if (s.phase === 'shot' && s.result && words) banner(ctx, s.result.text);
}
