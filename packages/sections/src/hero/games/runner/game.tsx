'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { font, H, SCALE, useCanvasGame, W, type Ink } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { metres, RUNNER, SPAN, start, step, type Run } from './rules';

const GLYPH: Record<string, string> = { low: '#', tall: '|', high: '=' };

function paint(ctx: CanvasRenderingContext2D, ink: Ink, r: Run) {
  const g = RUNNER.ground;
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';
  // The ground: a dotted text line that scrolls with the distance.
  font(ctx, ink.mono, 10);
  ctx.fillStyle = ink.muted;
  const shift = r.dist % 8;
  for (let x = -shift; x < W; x += 8) ctx.fillText('.', x, g + 8);
  // The prompt the runner starts from.
  font(ctx, ink.mono, 14, 700);
  ctx.fillText('$', 10, g);
  ctx.fillStyle = ink.fg;
  for (const o of r.obstacles) {
    const x = o.x - r.dist;
    if (x > W || x + o.w < 0) continue;
    const span = SPAN[o.kind];
    font(ctx, ink.mono, o.kind === 'tall' ? span.top + 4 : 12, 700);
    ctx.textAlign = 'center';
    for (let c = x; c < x + o.w - 1; c += o.kind === 'low' ? 8 : 6)
      ctx.fillText(GLYPH[o.kind]!, c + (o.kind === 'low' ? 4 : 3), g - span.bottom - (o.kind === 'high' ? 4 : 0));
    ctx.textAlign = 'start';
  }
  // The runner: a big @ standing, a small one ducking. Drawn in the accent, the one coloured thing in the strip.
  ctx.fillStyle = ink.accent;
  font(ctx, ink.mono, r.duck ? 10 : 18, 700);
  ctx.textAlign = 'center';
  ctx.fillText('@', RUNNER.x + RUNNER.w / 2, g - r.y);
  ctx.textAlign = 'start';
  // Distance, top right (the scoreboard sits in the middle).
  font(ctx, ink.mono, 10);
  ctx.fillStyle = ink.muted;
  ctx.textAlign = 'end';
  ctx.fillText(`${metres(r)} m`, W - 10, 20);
  ctx.textAlign = 'start';
}

/**
 * A glyph runner on a text line: jump the `#` and `|` posts, duck under the `=` bars. It speeds up as it goes.
 * The score is the distance in metres, sent at each obstacle cleared and at the end.
 */
export default function Runner({ running, onScore, onOver, label, helpId, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const r = useRef(start());
  const input = useRef({ jump: false, duck: false });
  const cleared = useRef(0);
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, t });
  latest.current = { onScore, onOver, t };

  useCanvasGame(
    canvas,
    running,
    (ctx, ink) => paint(ctx, ink, r.current),
    (dt) => {
      const run = r.current;
      const go = step(run, input.current, dt);
      input.current.jump = false;
      const n = metres(run);
      if (run.cleared !== cleared.current || !go) {
        cleared.current = run.cleared;
        latest.current.onScore(n);
      }
      if (!go) {
        const line = fill(latest.current.t.games.runner.over, { n });
        setSaid(line);
        latest.current.onOver(line);
      }
      return go;
    }
  );

  const key = (e: KeyboardEvent, down: boolean) => {
    const jump = e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
    const duck = e.code === 'ArrowDown' || e.code === 'KeyS';
    if ((!jump && !duck) || e.ctrlKey || e.metaKey || e.altKey) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (duck) input.current.duck = down && running;
    else if (down && running && !e.repeat) input.current.jump = true;
  };
  useGameKeys(canvas, key, () => (input.current.duck = false));
  const jump = () => {
    if (running) input.current.jump = true;
  };
  const duck = (on: boolean) => () => (input.current.duck = on && running);

  return (
    <div className="pf-game-play" data-pad-below="">
      {/* Runs left to right in every language: the strip is a line of a terminal, not text to mirror. */}
      <canvas
        ref={canvas}
        className="pf-game-canvas"
        width={W * SCALE}
        height={H * SCALE}
        tabIndex={0}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
        onPointerDown={jump}
      />
      <div className="pf-game-pad">
        <span />
        <span>
          <button
            type="button"
            className="pf-button"
            disabled={!running}
            onPointerDown={duck(true)}
            onPointerUp={duck(false)}
            onPointerLeave={duck(false)}
            onPointerCancel={duck(false)}
            // Enter or Space on the focused button (a click with no pointer) ducks for a moment.
            onClick={(e) => {
              if (e.detail !== 0 || !running) return;
              input.current.duck = true;
              setTimeout(() => (input.current.duck = false), 400);
            }}
          >
            {t.games.runner.duck}
          </button>
          <button type="button" className="pf-button" disabled={!running} onClick={jump}>
            {t.jump}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
