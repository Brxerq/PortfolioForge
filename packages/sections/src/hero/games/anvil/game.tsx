'use client';
import { useRef, useState } from 'react';
import { fill } from '../../../fill';
import { font, H, SCALE, useCanvasGame, W, type Ink } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { ANVIL, start, step, strike, type Forge } from './rules';

const BAR = { x: 24, w: W - 48, y: 98 };
const MARK = BAR.x + BAR.w * ANVIL.mark;
// A name in a right-to-left script is laid out right to left, so its first letter is forged first where it reads first.
const RTL = /[֐-ࣿיִ-﷿ﹰ-﻾]/;

function paint(ctx: CanvasRenderingContext2D, ink: Ink, f: Forge) {
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, W, H);
  // The name plate: forged letters in the accent, the lit one in the text colour and underlined, the rest muted.
  const n = f.letters.length;
  const size = Math.min(22, (W - 40) / n);
  const rtl = f.letters.some((l) => RTL.test(l));
  font(ctx, ink.body, size * 0.8, 700);
  ctx.textAlign = 'center';
  f.letters.forEach((letter, i) => {
    const slot = rtl ? n - 1 - i : i;
    const x = W / 2 + (slot - (n - 1) / 2) * size;
    ctx.fillStyle = i < f.done ? ink.accent : i === f.done ? ink.fg : ink.muted;
    ctx.fillText(letter, x, 72);
    if (i === f.done && !f.over) ctx.fillRect(x - size * 0.3, 76, size * 0.6, 1.5);
  });
  // Lives, bottom left.
  font(ctx, ink.mono, 9);
  ctx.textAlign = 'start';
  ctx.fillStyle = ink.muted;
  ctx.fillText('♦'.repeat(f.lives) + '◇'.repeat(ANVIL.lives - f.lives), BAR.x, BAR.y - 8);
  // The bar and the mark over the anvil.
  ctx.fillStyle = ink.border;
  ctx.fillRect(BAR.x, BAR.y, BAR.w, 1.5);
  ctx.fillStyle = ink.muted;
  ctx.fillRect(MARK - 9, BAR.y + 4, 18, 4);
  ctx.fillRect(MARK - 4, BAR.y + 8, 8, 6);
  ctx.fillStyle = ink.fg;
  ctx.fillRect(MARK - 0.75, BAR.y - 10, 1.5, 12);
  // The sparks: a dot with a short trail.
  for (const s of f.sparks) {
    const x = BAR.x + BAR.w * s;
    ctx.fillStyle = ink.accent;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(x - 10, BAR.y - 0.5, 10, 2.5);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(x, BAR.y + 0.75, 2.6, 0, Math.PI * 2);
    ctx.fill();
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
    (ctx, ink) => paint(ctx, ink, f.current),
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
    if (!strike(g)) return;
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
