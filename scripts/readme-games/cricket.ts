import { ART } from '../../packages/sections/src/hero/games/cricket/art';
import { H, MATCH, W } from '../../packages/sections/src/hero/games/cricket/config';
import { SCALE, draw, stadium } from '../../packages/sections/src/hero/games/cricket/draw';
import { ballsLeft, demo, newMatch, step } from '../../packages/sections/src/hero/games/cricket/rules';
import { recorder, type Op } from './ops';

const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const image = async (src: string) => {
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
};
const r1 = (n: number) => Math.round(n * 10) / 10;

/** The first match (by seed) whose first ball goes for four or six: that ball makes the clip. */
function seedOfFour() {
  for (let seed = 1; seed < 500; seed++) {
    const s = newMatch(1, MATCH.overs, seed);
    for (let i = 0; i < 120 * 20 && !s.result; i++) step(s, demo(s));
    if (s.result && !s.result.out && s.result.runs >= 4) return seed;
  }
  throw new Error('no seed gives a boundary first ball');
}

/**
 * The demo batter's first ball of a match that hits a boundary, from the wait before the run-up until the result has
 * shown, sampled `fps` times a second. Each sample is what the game's own draw() paints, recorded as rectangles and
 * cuts of the sprite sheet; the sheet is cut down to the poses the clip uses, at the largest size it draws them.
 */
export async function cricket() {
  // Fewer samples than the other games: each one is the whole picture, and the card has a size limit.
  const fps = 15;
  const art = await image(ART.sprites);
  const backdrop = async (dark: boolean) => {
    const bg = canvas(W * SCALE, H * SCALE);
    stadium(bg.getContext('2d')!, await image(dark ? ART.dusk : ART.day), dark);
    return bg.toDataURL('image/webp', 0.8);
  };
  const empty = canvas(W * SCALE, H * SCALE);
  const rec = recorder(W * SCALE, H * SCALE, empty);
  const s = newMatch(1, MATCH.overs, seedOfFour());
  const per = Math.round(1 / fps / MATCH.step);
  const frames: Op[][] = [];
  const board: { score: string; left: number; need: number }[] = [];
  let shown = false;
  for (let i = 0; i < 20 * fps; i++) {
    for (let n = 0; n < per; n++) step(s, demo(s));
    if (s.phase === 'shot') shown = true;
    else if (shown) break;
    draw(rec.ctx, s, empty, art, false, false);
    frames.push(rec.take());
    board.push({ score: `${s.runs}/${s.wickets}`, left: ballsLeft(s), need: Math.max(0, s.target - s.runs) });
  }

  // The sheet: each cut the clip uses, once, at the largest size it is drawn (never larger than the art).
  const cuts = new Map<string, { src: number[]; k: number }>();
  for (const f of frames)
    for (const o of f)
      if (o.k === 'i') {
        const key = o.src.join();
        const k = Math.min(1, Math.max(cuts.get(key)?.k ?? 0, o.w / o.src[2]!));
        cuts.set(key, { src: o.src, k });
      }
  const list = [...cuts.entries()];
  let [x, y, row, width] = [0, 0, 0, 0];
  const place = new Map<string, number[]>();
  for (const [key, { src, k }] of list) {
    const [w, h] = [Math.ceil(src[2]! * k), Math.ceil(src[3]! * k)];
    if (x + w > 512) [x, y, row] = [0, y + row + 1, 0];
    place.set(key, [x, y, w, h]);
    [x, row, width] = [x + w + 1, Math.max(row, h), Math.max(width, x + w)];
  }
  const sheet = canvas(width, y + row);
  const sc = sheet.getContext('2d')!;
  sc.imageSmoothingQuality = 'high';
  for (const [key, { src }] of list) {
    const [px, py, w, h] = place.get(key)!;
    sc.drawImage(art, src[0]!, src[1]!, src[2]!, src[3]!, px!, py!, w!, h!);
  }

  // Each op as a short list: [kind, ...where, colour or cut, alpha]. Colours are kept in one list.
  const colours: string[] = [];
  const colour = (c: string) => (colours.includes(c) ? colours.indexOf(c) : colours.push(c) - 1);
  const ops = frames.map((f) =>
    f.map((o) =>
      o.k === 'r'
        ? ['r', r1(o.x), r1(o.y), r1(o.w), r1(o.h), colour(o.fill), r1(o.a)]
        : o.k === 'e'
          ? ['e', r1(o.x), r1(o.y), r1(o.rx), r1(o.ry), colour(o.fill), r1(o.a)]
          : ['i', ...place.get(o.src.join())!, r1(o.x), r1(o.y), r1(o.w), r1(o.h), o.flip ? 1 : 0, r1(o.a)]
    )
  );
  return {
    fps,
    size: [W * SCALE, H * SCALE],
    light: await backdrop(false),
    dark: await backdrop(true),
    sheet: sheet.toDataURL('image/webp', 0.9),
    sheetSize: [sheet.width, sheet.height],
    colours,
    track: ops,
    board
  };
}
