import { H, KICK, MATCH, W } from '../../packages/sections/src/hero/games/football/config';
import { SCALE, draw, stadium } from '../../packages/sections/src/hero/games/football/draw';
import { PLAYERS } from '../../packages/sections/src/hero/games/football/players';
import {
  demo,
  kickoff,
  pose,
  step,
  type Player,
  type State
} from '../../packages/sections/src/hero/games/football/rules';

const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const AWAY = -10_000;

/** One object of the match drawn alone by the game's own draw(), cut from a box around it in game units. */
function cell(
  layer: HTMLCanvasElement,
  atlas: HTMLImageElement,
  empty: HTMLCanvasElement,
  s: State,
  keep: 'p' | 'c' | 'b',
  box: number[]
) {
  const t: State = structuredClone(s);
  for (const k of ['p', 'c', 'b'] as const) if (k !== keep) t[k].x = AWAY;
  t.goal = 0;
  t.impact.age = Infinity;
  t.net.age = Infinity;
  const ctx = layer.getContext('2d')!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, layer.width, layer.height);
  draw(ctx, t, empty, atlas, true);
  const o = s[keep];
  const [bx, by, bw, bh] = box as [number, number, number, number];
  // One pixel a game unit, as the sheet and the backdrop.
  const out = canvas(bw, bh);
  const oc = out.getContext('2d')!;
  oc.imageSmoothingEnabled = false;
  oc.drawImage(
    layer,
    Math.round(o.x * SCALE) + bx * SCALE,
    Math.round(o.y * SCALE) + by * SCALE,
    bw * SCALE,
    bh * SCALE,
    0,
    0,
    bw,
    bh
  );
  return out;
}

/** The cell of the player sheet the game draws (football/draw.ts sprite()), and its kit row. */
function frameOf(o: Player, t: number, cpu: boolean) {
  const state = pose(o);
  let frame = 12 + (Math.floor(t * 5) % 4);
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
  const row = cpu ? (o.dir < 0 ? 8 : 0) : 4;
  return [frame % 4, Math.floor(frame / 4) + row];
}

/**
 * The demo match (the game's own attract mode) from kick-off until just after its second goal, sampled `fps` times a
 * second: the stadium in light and dark, the player sheet and the ball's turns at one pixel a game unit, and where
 * each one is at each sample. Runs in a browser: the game draws on a canvas.
 */
export async function football(fps: number) {
  const atlas = new Image();
  atlas.src = PLAYERS;
  await atlas.decode();
  const k = 0.5;
  const sheet = canvas(224 * k, 672 * k);
  const sc = sheet.getContext('2d')!;
  sc.imageSmoothingEnabled = false;
  sc.drawImage(atlas, 0, 0, 224 * k, 672 * k);
  const backdrop = (dark: boolean) => {
    const bg = canvas(W * SCALE, H * SCALE);
    stadium(bg.getContext('2d')!, dark);
    const small = canvas(W, H);
    const smc = small.getContext('2d')!;
    smc.imageSmoothingEnabled = false;
    smc.drawImage(bg, 0, 0, W, H);
    return small.toDataURL('image/png');
  };
  const light = backdrop(false);
  const dark = backdrop(true);
  const empty = canvas(W * SCALE, H * SCALE);
  const layer = canvas(W * SCALE, H * SCALE);
  const s = kickoff();
  const balls: HTMLCanvasElement[] = [];
  const seen: string[] = [];
  const id = (c: HTMLCanvasElement) => {
    const png = c.toDataURL('image/png');
    let i = seen.indexOf(png);
    if (i < 0) {
      i = seen.push(png) - 1;
      balls.push(c);
    }
    return i;
  };
  const track: Record<string, unknown>[] = [];
  let goals = 0;
  let wasGoal = false;
  const per = Math.round(1 / fps / MATCH.step);
  for (let i = 0; i < 90 * fps; i++) {
    let done = false;
    for (let n = 0; n < per; n++) {
      const input = demo(s);
      step(s, input, MATCH.step, input.sharp);
      if (s.goal > 0 && !wasGoal) goals++;
      if (wasGoal && s.goal <= 0 && goals >= 2) done = true;
      wasGoal = s.goal > 0;
      if (done) break;
    }
    if (done) break;
    track.push({
      p: [s.p.x, s.p.y, s.p.dir, ...frameOf(s.p, s.t, false)],
      c: [s.c.x, s.c.y, s.c.dir, ...frameOf(s.c, s.t, true)],
      b: [s.b.x, s.b.y, id(cell(layer, atlas, empty, s, 'b', [-7, -7, 14, 14]))],
      score: s.score,
      cpu: s.cpu,
      goal: s.goal > 0,
      last: s.last,
      time: Math.ceil(s.time)
    });
  }
  const strip = canvas(14 * balls.length, 14);
  balls.forEach((b, i) => strip.getContext('2d')!.drawImage(b, i * 14, 0));
  return { light, dark, sheet: sheet.toDataURL('image/png'), ball: strip.toDataURL('image/png'), track };
}
