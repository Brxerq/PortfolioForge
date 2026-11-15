'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { font, H, SCALE, useCanvasGame, W, type Ink, type View } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { command, metres, RUNNER, score, SPAN, start, step, type Run } from './rules';

const GLYPH: Record<string, string> = { low: '#', tall: '|', high: '=' };
/** What a command "prints" in the log behind the run, after it is typed. Shell output, the same in every language. */
const OUTPUT: Record<string, string> = {
  ls: 'about  projects  work',
  make: 'build ok',
  'git push': 'main -> main',
  'npm test': 'all tests pass',
  'cd ~/site': '',
  'ssh forge': 'connected'
};

/** An older session's log, shown dim in the rows the run has not filled. Shell output, the same in every language. */
const LOG = [
  '[ ok ] mounted /home',
  '$ git status',
  'nothing to commit',
  '$ ls ~/notes',
  'ideas.md  todo.md',
  '$ date',
  'Mon 09:41',
  '$ uptime',
  'up 12 days',
  '$ echo $SHELL',
  '/bin/sh'
];

function paint(ctx: CanvasRenderingContext2D, ink: Ink, r: Run, { w, h, top }: View, name: string) {
  const g = h - 16;
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'start';
  // Behind the run: the terminal's log of the commands typed so far, and the one being typed, with a cursor.
  const size = Math.max(8, Math.min(12, (g - 52 - top) / 4));
  const lead = size * 1.2;
  // The prompt sits just over the run, and the log rises from it to the scoreboard.
  const y = g - 40;
  const room = Math.max(1, Math.floor((y - top - size) / lead) + 1);
  // The session opens with the person's login, so the log is never empty.
  const login = name.trim().toLowerCase().replace(/\s+/g, '') || 'guest';
  const lines = ['$ whoami', login, ...r.log.flatMap((c) => [`$ ${c}`, OUTPUT[c] ?? ''])].filter(Boolean);
  const shown = lines.slice(-(room - 1));
  // Rows the session has not filled yet show an older log, dimmer, that scrolls up as the runner goes.
  const older = Math.floor(r.dist / 120);
  const filler = Array.from({ length: room - 1 - shown.length }, (_, i) => LOG[(older + i) % LOG.length]!);
  const row = (i: number) => y - (room - 1 - i) * lead;
  font(ctx, ink.mono, size);
  ctx.fillStyle = ink.muted;
  ctx.globalAlpha = 0.55;
  filler.forEach((line, i) => ctx.fillText(line, 12, row(i)));
  ctx.globalAlpha = 1;
  shown.forEach((line, i) => ctx.fillText(line, 12, row(filler.length + i)));
  const cmd = command(r);
  ctx.fillStyle = ink.fg;
  ctx.fillText(`$ ${cmd.slice(0, r.typed)}`, 12, y);
  const typed = ctx.measureText(`$ ${cmd.slice(0, r.typed)}`).width;
  ctx.fillStyle = ink.border;
  ctx.fillText(cmd.slice(r.typed), 12 + typed, y);
  ctx.fillStyle = ink.accent;
  ctx.fillRect(12 + typed, y + 2, ctx.measureText(cmd[r.typed] ?? ' ').width, 2);
  // Distance, top right, under the scoreboard (the scoreboard has the score).
  ctx.textAlign = 'end';
  ctx.fillStyle = ink.muted;
  ctx.fillText(`${metres(r)} m`, w - 12, top + size);
  ctx.textAlign = 'start';
  // The ground: a dotted text line that scrolls with the distance.
  font(ctx, ink.mono, 14);
  ctx.fillStyle = ink.muted;
  const shift = r.dist % 8;
  for (let x = -shift; x < w; x += 8) ctx.fillText('.', x, g + 10);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink.fg;
  for (const o of r.obstacles) {
    const x = o.x - r.dist;
    if (x > w || x + o.w < 0) continue;
    const span = SPAN[o.kind];
    font(ctx, ink.mono, o.kind === 'tall' ? span.top + 6 : 15, 700);
    for (let c = x; c < x + o.w - 1; c += o.kind === 'low' ? 8 : 6)
      ctx.fillText(GLYPH[o.kind]!, c + (o.kind === 'low' ? 4 : 3), g - span.bottom - (o.kind === 'high' ? 3 : 0));
  }
  // The next letter of the command, in a bracket so it reads as a key to pick up.
  if (r.letter) {
    const x = r.letter.x - r.dist + 4.5;
    font(ctx, ink.mono, 14, 700);
    ctx.fillStyle = ink.accent;
    ctx.fillText(r.letter.ch, x, g - r.letter.y);
    font(ctx, ink.mono, 14);
    ctx.fillStyle = ink.muted;
    ctx.fillText('[', x - 9, g - r.letter.y);
    ctx.fillText(']', x + 9, g - r.letter.y);
  }
  // The runner: a big @ standing, a small one ducking, after the prompt it started from.
  font(ctx, ink.mono, 16, 700);
  ctx.fillStyle = ink.muted;
  ctx.fillText('$', 16, g);
  ctx.fillStyle = ink.accent;
  font(ctx, ink.mono, r.duck ? 12 : 21, 700);
  ctx.fillText('@', RUNNER.x + RUNNER.w / 2, g - r.y);
  ctx.textAlign = 'start';
}

/**
 * A glyph runner on a terminal line: jump the `#` and `|` posts, duck under the `=` bars, and pick up the letters
 * that type the command at the prompt. It speeds up as it goes. The score is the distance in metres plus a bonus
 * per command typed, sent at each obstacle cleared, each command and the end.
 */
export default function Runner({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const r = useRef(start());
  const input = useRef({ jump: false, duck: false });
  const cleared = useRef(0);
  const commands = useRef(0);
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, t, name });
  latest.current = { onScore, onOver, t, name };

  useCanvasGame(
    canvas,
    running,
    (ctx, ink, view) => paint(ctx, ink, r.current, view, latest.current.name),
    (dt) => {
      const run = r.current;
      const go = step(run, input.current, dt);
      input.current.jump = false;
      const typed = run.log.length !== commands.current;
      if (typed) {
        commands.current = run.log.length;
        setSaid(fill(latest.current.t.games.runner.typed, { command: run.log.at(-1) ?? '' }));
      }
      if (run.cleared !== cleared.current || typed || !go) {
        cleared.current = run.cleared;
        latest.current.onScore(score(run));
      }
      if (!go) {
        const line = fill(latest.current.t.games.runner.over, { n: metres(run) });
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
