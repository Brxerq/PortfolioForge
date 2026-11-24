import { H, STEP, W, type View } from '../../packages/sections/src/hero/games/canvas';
import { TOKEN_OF, capture, sentinel, svgRecorder } from './svg';

/** The view the card shows: the wide strip, under the card's scoreboard (36 of its 840 pixels a row, 2.1 a unit). */
export const VIEW: View = { w: W, h: H, top: 20 };

/** A seeded random number in [0, 1) (mulberry32), so each recording is the same every run. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Records a game that paints in the page's colours: `frame` runs the game one sample on (`per` fixed steps) and
 * paints it with the given context and ink; it returns the score, or null to end the clip. Light and dark are both recorded,
 * as a game may paint them differently.
 */
export function themed(
  fps: number,
  max: number,
  run: (dark: boolean) => (ctx: CanvasRenderingContext2D, per: number, dt: number) => number | null
) {
  capture();
  fps = Math.min(fps, 20);
  // The card puts its own token where the game painted each sentinel colour.
  const out: Record<string, unknown> = { fps, view: [VIEW.w, VIEW.h], tokens: TOKEN_OF };
  const per = Math.round(1 / fps / STEP);
  for (const dark of [false, true]) {
    const rec = svgRecorder(VIEW.w, VIEW.h, VIEW);
    const frame = run(dark);
    // Each different shape once; a sample is a list of [shape, x, y, alpha], with a clip [..., clip].
    const shapes: string[] = [];
    const track: (string | number)[][][] = [];
    const score: number[] = [];
    for (let i = 0; i < max * fps; i++) {
      rec.reset();
      const now = frame(rec.ctx, per, STEP);
      if (now === null) break;
      score.push(now);
      track.push(
        rec.take().map((p) => {
          let n = shapes.indexOf(p.s);
          if (n < 0) n = shapes.push(p.s) - 1;
          return p.c ? [n, p.x, p.y, p.a, p.c] : [n, p.x, p.y, p.a];
        })
      );
    }
    out[dark ? 'dark' : 'light'] = {
      shapes,
      track,
      defs: rec.defs(shapes.join('') + JSON.stringify(track.map((f) => f.map((v) => v[4] ?? ''))))
    };
    out.score = score;
  }
  return out;
}

export { sentinel };
