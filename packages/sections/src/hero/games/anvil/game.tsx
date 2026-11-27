'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { font, H, SCALE, useCanvasGame, W, type Ink, type View } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { ANVIL, start, step, strike, type Forge } from './rules';

// A name in a right-to-left script is laid out right to left, so its first letter is forged first where it reads first.
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefe]/;
/** The anvil, as pixel rows ("x" is a lit pixel): a horn on the left, the face on top, a waist and a foot. */
const ANVIL_ROWS = [
  '..xxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxxx',
  '.xxxxxxxxxxxxxx.',
  '.....xxxxxxx....',
  '......xxxxx.....',
  '.....xxxxxxx....',
  '...xxxxxxxxxxx..'
];

/** The room's glow: it fades to the background colour, not to 'transparent', which is black and greys the edge. */
function glow(ctx: CanvasRenderingContext2D, ink: Ink, x: number, y: number, r: number, strength: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, ink.accent);
  g.addColorStop(1, ink.bg);
  ctx.globalAlpha = strength;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.globalAlpha = 1;
}

export function paint(ctx: CanvasRenderingContext2D, ink: Ink, f: Forge, { w, h, top }: View, cold: string) {
  const px = w < 400 ? 4.5 : 3.4;
  const bar = { x: 20, w: w - 40, y: h - 9 - ANVIL_ROWS.length * px - 4 };
  const mark = bar.x + bar.w * ANVIL.mark;
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, w, h);
  // The forge's glow around the anvil: warm on a dark page, softer on a light one.
  glow(ctx, ink, mark, bar.y, Math.min(w, h) * 0.75, ink.dark ? 0.3 : 0.16);
  // The name plate: forged letters glow in the accent, the lit one is in the text colour and underlined, the rest are
  // outlines.
  const n = f.letters.length;
  const size = Math.min(30, (w - 40) / n, (bar.y - top) * 0.55);
  const rtl = f.letters.some((l) => RTL.test(l));
  // At the end the plate moves up under the scoreboard, clear of the result and Play again in the middle.
  const row = f.over ? top + size * 0.7 : top + (bar.y - top) * 0.55;
  font(ctx, ink.body, size * 0.85, 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  f.letters.forEach((letter, i) => {
    const slot = rtl ? n - 1 - i : i;
    const x = w / 2 + (slot - (n - 1) / 2) * size;
    if (i > f.done || (f.over && i === f.done)) {
      // A letter not forged yet is cold metal: only its outline.
      ctx.strokeStyle = ink.muted;
      ctx.lineWidth = 1;
      ctx.strokeText(letter, x, row);
      return;
    }
    ctx.fillStyle = i < f.done ? ink.accent : ink.fg;
    // A forged letter glows like hot metal.
    ctx.shadowColor = ink.accent;
    // On a light page a wide glow blurs the letter into the paper: keep it tight there.
    ctx.shadowBlur = i < f.done ? size * (ink.dark ? 0.6 : 0.25) : 0;
    ctx.fillText(letter, x, row);
    if (i < f.done) ctx.fillText(letter, x, row);
    ctx.shadowBlur = 0;
    if (i === f.done && !f.over) ctx.fillRect(x - size * 0.3, row + 4, size * 0.6, 2);
  });
  // Lives, left over the bar: a diamond 12 across each, filled while it is left, an outline once lost.
  ctx.textAlign = 'start';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < ANVIL.lives; i++) {
    const cx = bar.x + 6 + i * 16;
    const cy = bar.y - 12;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 6, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx - 6, cy);
    ctx.closePath();
    ctx.fillStyle = ink.accent;
    ctx.strokeStyle = ink.muted;
    if (i < f.lives) ctx.fill();
    else ctx.stroke();
  }
  // The bar, and the pixel anvil under the mark.
  ctx.fillStyle = ink.border;
  ctx.fillRect(bar.x, bar.y, bar.w, 2);
  const left = mark - (ANVIL_ROWS[0]!.length * px) / 2;
  ctx.fillStyle = ink.muted;
  ANVIL_ROWS.forEach((r, y) =>
    [...r].forEach((c, x) => c === 'x' && ctx.fillRect(left + x * px, bar.y + 5 + y * px, px, px))
  );
  // The anvil's face, lit by the forge.
  ctx.fillStyle = ink.accent;
  ctx.fillRect(left + 2 * px, bar.y + 5, (ANVIL_ROWS[0]!.length - 2) * px, px);
  // The mark: dim while the hammer is cold after a strike that missed.
  ctx.fillStyle = f.cool > 0 ? ink.muted : ink.fg;
  ctx.fillRect(mark - 1, bar.y - 14, 2, 16);
  // And a word beside it, so the pause after a blind strike reads as the hammer cooling, not as a missed key.
  if (f.cool > 0) {
    font(ctx, ink.body, 12, 700);
    ctx.fillStyle = ink.fg;
    ctx.textBaseline = 'middle';
    // A longer word in another language is narrowed to the room right of the mark.
    ctx.fillText(cold, mark + 8, bar.y - 9, w - mark - 12);
  }
  // The sparks: a glowing dot with a fading trail.
  for (const s of f.sparks) {
    const x = bar.x + bar.w * s;
    const trail = ctx.createLinearGradient(x - 28, 0, x, 0);
    trail.addColorStop(0, 'transparent');
    trail.addColorStop(1, ink.accent);
    ctx.fillStyle = trail;
    ctx.fillRect(x - 28, bar.y - 1, 28, 4);
    ctx.fillStyle = ink.accent;
    ctx.shadowColor = ink.accent;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(x, bar.y + 1, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

/** The name forge: strike in time as sparks cross the mark to forge the person's name, letter by letter. */
export default function Anvil({ running, onScore, onOver, label, helpId, name, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const f = useRef(start(name));
  const [said, setSaid] = useState('');
  const latest = useRef({ onScore, onOver, t });
  latest.current = { onScore, onOver, t };

  const end = () => {
    const g = f.current;
    const { t } = latest.current;
    const line =
      g.done === g.letters.length
        ? fill(t.games.anvil.done, { n: g.score })
        : fill(t.games.anvil.lost, { n: g.done, total: g.letters.length });
    setSaid(line);
    latest.current.onOver(line);
  };

  useCanvasGame(
    canvas,
    running,
    (ctx, ink, view) => paint(ctx, ink, f.current, view, latest.current.t.games.anvil.cold),
    (dt) => {
      const g = f.current;
      // A strike can end the round between steps: then end() has run already.
      if (g.over) return false;
      const go = step(g, dt);
      if (g.missed) setSaid(fill(latest.current.t.games.anvil.missed, { n: g.lives }));
      if (!go) end();
      return go;
    }
  );

  const hit = () => {
    const g = f.current;
    if (!running || g.over) return;
    const letter = g.letters[g.done];
    if (!strike(g)) {
      setSaid(t.games.anvil.cold);
      return;
    }
    onScore(g.score);
    setSaid(fill(t.games.anvil.forged, { letter: letter ?? '' }));
    if (g.over) end();
  };
  const key = (e: KeyboardEvent, down: boolean) => {
    if ((e.code !== 'Space' && e.code !== 'Enter') || e.ctrlKey || e.metaKey || e.altKey) return;
    // A game key never scrolls the page, also while paused or over.
    e.preventDefault();
    if (down && !e.repeat) hit();
  };
  useGameKeys(canvas, key, () => {});

  return (
    <div className="pf-game-play" data-pad-below="">
      <canvas
        ref={canvas}
        className="pf-game-canvas"
        width={W * SCALE}
        height={H * SCALE}
        tabIndex={0}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
        onPointerDown={hit}
      />
      <div className="pf-game-pad">
        <span />
        <span>
          <button type="button" className="pf-button" disabled={!running} onClick={hit}>
            {t.games.anvil.strike}
          </button>
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
