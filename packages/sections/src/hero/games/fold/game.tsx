'use client';
import { type PointerEvent, useRef, useState } from 'react';
import { fill } from '../../../fill';
import { at, font, H, SCALE, useCanvasGame, W, type Ink, type View } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { canFold, fold, met, par, sheet, SHEETS, type Edge, type Sheet } from './rules';

const KEYS: Record<string, Edge> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'top', ArrowDown: 'bottom' };

type Play = { round: number; first: Sheet; now: Sheet; best: number };
const deal = (round: number): Play => {
  const s = sheet(round);
  return { round, first: s, now: s, best: par(s) };
};

/** The sheet's place on the canvas: its cell size stays that of the whole sheet, so a fold shows it shrink. */
function layout(p: Play, view: View) {
  // The sheet sits under the scoreboard and the corner words, as big as the field allows.
  const box = { x: 12, y: view.top + 18, w: view.w - 24, h: view.h - view.top - 24 };
  const cell = Math.min(box.w / p.first.w, box.h / p.first.h);
  const w = p.now.w * cell;
  const h = p.now.h * cell;
  return { cell, w, h, x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2 };
}

function paint(ctx: CanvasRenderingContext2D, ink: Ink, p: Play, picked: Edge, t: GameProps['t'], view: View) {
  const { cell, w, h, x, y } = layout(p, view);
  // Corner words: 12 pixels on a phone, where a unit is a pixel.
  const small = view.w < W ? 12 : 9;
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = ink.muted;
  font(ctx, ink.body, small);
  ctx.fillText(`${p.round + 1} / ${SHEETS.length}`, 12, view.top + small);
  // The sheet: paper (the lighter surface in dark mode), ruled lines.
  ctx.fillStyle = ink.dark ? ink.surface2 : ink.surface;
  ctx.fillRect(x, y, w, h);
  if (ink.dark) {
    // A dark page's surfaces sit close to its background: a thin wash of the text colour lifts the paper.
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = ink.fg;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
  }
  // On the lifted paper of a dark page the border colour is too faint for the rules.
  ctx.strokeStyle = ink.dark ? ink.muted : ink.border;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  for (let r = 1; r < p.now.h; r++) {
    ctx.moveTo(x, y + r * cell);
    ctx.lineTo(x + w, y + r * cell);
  }
  ctx.stroke();
  // The fold line of the picked edge, dashed, and the edge itself in the accent.
  const side = picked === 'left' || picked === 'right';
  const n = side ? p.now.w : p.now.h;
  const f = picked === 'left' || picked === 'top' ? Math.floor(n / 2) : Math.ceil(n / 2);
  ctx.strokeStyle = ink.muted;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  if (canFold(p.now, picked)) {
    if (side) {
      ctx.moveTo(x + f * cell, y - 4);
      ctx.lineTo(x + f * cell, y + h + 4);
    } else {
      ctx.moveTo(x - 4, y + f * cell);
      ctx.lineTo(x + w + 4, y + f * cell);
    }
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = ink.accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const edge = {
    left: [x, y, x, y + h],
    right: [x + w, y, x + w, y + h],
    top: [x, y, x + w, y],
    bottom: [x, y + h, x + w, y + h]
  }[picked];
  ctx.moveTo(edge[0]!, edge[1]!);
  ctx.lineTo(edge[2]!, edge[3]!);
  ctx.stroke();
  // The two ink marks: a dot and a ring, so they differ by shape, not only by place.
  // At least 12 across on a phone.
  const r = Math.max(6, Math.min(cell * 0.3, 9));
  const spot = ([mx, my]: readonly [number, number]) => [x + (mx + 0.5) * cell, y + (my + 0.5) * cell] as const;
  // Before the first fold of a sheet, a faint dotted line shows which two marks must meet.
  if (p.now === p.first) {
    ctx.strokeStyle = ink.muted;
    ctx.lineWidth = 1;
    ctx.setLineDash([1.5, 3]);
    ctx.beginPath();
    ctx.moveTo(...spot(p.now.marks[0]));
    ctx.lineTo(...spot(p.now.marks[1]));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  p.now.marks.forEach((m, i) => {
    ctx.beginPath();
    ctx.arc(...spot(m), i ? r : r * 0.8, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.fillStyle = ink.fg;
    ctx.strokeStyle = ink.fg;
    if (i) ctx.stroke();
    else ctx.fill();
  });
  ctx.fillStyle = ink.muted;
  font(ctx, ink.body, small);
  ctx.textAlign = 'end';
  ctx.fillText(t.games.fold.edges[picked], view.w - 12, view.top + small);
  ctx.textAlign = 'start';
}

/**
 * Paper fold, turn by turn: fold the ruled sheet until its two ink marks meet. Three sheets make a round; the
 * score is the number of folds (fewer is better).
 */
export default function Fold({ running, onScore, onOver, label, helpId, t }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [play, setPlay] = useState(() => deal(0));
  const [picked, setPicked] = useState<Edge>('left');
  const [folds, setFolds] = useState(0);
  const [said, setSaid] = useState(() => fill(t.games.fold.sheet, { n: 1, total: SHEETS.length, par: play.best }));
  const f = t.games.fold;

  const view = useCanvasGame(canvas, running, (ctx, ink, v) => paint(ctx, ink, play, picked, t, v));

  const doFold = (e: Edge) => {
    if (!running || !canFold(play.now, e)) return;
    const now = fold(play.now, e);
    const n = folds + 1;
    setFolds(n);
    onScore(n);
    const step = fill(f.folded, { edge: f.edges[e], n });
    if (!met(now)) {
      setPlay({ ...play, now });
      setSaid(step);
      return;
    }
    const round = play.round + 1;
    if (round === SHEETS.length) {
      setPlay({ ...play, now });
      setSaid(`${step} ${f.met}`);
      onOver(fill(f.over, { n }));
      return;
    }
    const next = deal(round);
    setPlay(next);
    setSaid(`${step} ${f.met} ${fill(f.sheet, { n: round + 1, total: SHEETS.length, par: next.best })}`);
  };

  const key = (e: KeyboardEvent, down: boolean) => {
    const edge = KEYS[e.code];
    const go = e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter';
    if ((!edge && !go) || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (!down || !running || e.repeat) return;
    if (edge) {
      setPicked(edge);
      setSaid(fill(f.picked, { edge: f.edges[edge] }));
    } else doFold(picked);
  };
  useGameKeys(canvas, key, () => {});

  // A tap folds the edge of the sheet nearest to it.
  const tap = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!running) return;
    const p = at(e, e.currentTarget, view.current);
    const { x, y, w, h } = layout(play, view.current);
    const gaps: [Edge, number][] = [
      ['left', Math.abs(p.x - x) / w],
      ['right', Math.abs(p.x - x - w) / w],
      ['top', Math.abs(p.y - y) / h],
      ['bottom', Math.abs(p.y - y - h) / h]
    ];
    const edge = gaps.filter(([g]) => canFold(play.now, g)).sort((a, b) => a[1] - b[1])[0]?.[0];
    if (!edge) return;
    setPicked(edge);
    doFold(edge);
  };

  return (
    <div className="pf-game-play">
      <canvas
        ref={canvas}
        className="pf-game-canvas"
        width={W * SCALE}
        height={H * SCALE}
        tabIndex={0}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
        onPointerDown={tap}
      />
      <p className="sr-only" aria-live="polite">
        {running ? said : ''}
      </p>
    </div>
  );
}
