import { ART } from '../../packages/sections/src/hero/games/volleyball/art';
import { H, MATCH, W } from '../../packages/sections/src/hero/games/volleyball/config';
import { SCALE, beach } from '../../packages/sections/src/hero/games/volleyball/draw';
import {
  demo,
  newMatch,
  pose,
  step,
  type Player,
  type State
} from '../../packages/sections/src/hero/games/volleyball/rules';
import sprites from '../../packages/sections/src/hero/games/volleyball/sprites';

/** Seconds the computer's side plays before it lets the ball drop. */
const RALLY = 5;
const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const image = async (src: string) => {
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
};

/** The pose the game draws (volleyball/draw.ts frameOf()), as its index in the sheet. */
function frameOf(s: State, o: Player) {
  const p = pose(o);
  const name =
    s.rally > 0 && o.side === s.last && (p === 'idle' || p === 'run')
      ? 'cheer'
      : p === 'run'
        ? Math.floor(o.stride / 3) % 2
          ? 'runB'
          : 'runA'
        : p;
  return Math.max(0, sprites.poses.indexOf(name));
}

/**
 * The demo rally (the computer plays both sides) from the first serve: after a few hits the computer's side stops,
 * so your side wins the point, until the next serve; sampled `fps` times a second: the beach in light and dark as the game draws it, and where each player and the ball are.
 */
export async function volleyball(fps: number) {
  const backdrop = async (dark: boolean) => {
    const bg = canvas(W * SCALE, H * SCALE);
    beach(bg.getContext('2d')!, await image(dark ? ART.dusk : ART.day), dark);
    return bg.toDataURL('image/webp', 0.8);
  };
  const s = newMatch();
  const track: Record<string, unknown>[] = [];
  const per = Math.round(1 / fps / MATCH.step);
  const rest = { x: 0, jump: false, hit: false };
  for (let i = 0; i < 40 * fps && !s.over; i++) {
    let served = false;
    for (let n = 0; n < per; n++) {
      const wasRally = s.rally > 0;
      if (s.t >= RALLY) s.brain = { wait: Infinity, input: rest };
      step(s, demo(s), MATCH.step, s.t < RALLY);
      if (wasRally && s.rally <= 0) served = true;
    }
    if (served) break;
    const turn = ((s.b.angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    track.push({
      p: [s.p.x, s.p.y, s.p.dir, frameOf(s, s.p)],
      c: [s.c.x, s.c.y, s.c.dir, frameOf(s, s.c)],
      b: [s.b.x, s.b.y, Math.floor((turn / (2 * Math.PI)) * sprites.ball.length) % sprites.ball.length],
      score: s.score,
      cpu: s.cpu
    });
  }
  const [players, props] = [await image(ART.players), await image(ART.props)];
  return {
    sizes: [players.naturalWidth, players.naturalHeight, props.naturalWidth, props.naturalHeight],
    light: await backdrop(false),
    dark: await backdrop(true),
    players: ART.players,
    props: ART.props,
    you: sprites.you,
    cpu: sprites.cpu,
    ball: sprites.ball,
    target: MATCH.target,
    track
  };
}
