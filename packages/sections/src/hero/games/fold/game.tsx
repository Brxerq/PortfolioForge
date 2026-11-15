'use client';
import { type PointerEvent, useRef, useState } from 'react';
import { fill } from '../../../fill';
import { at, font, H, SCALE, useCanvasGame, W, type Ink } from '../canvas';
import { useGameKeys } from '../keys';
import type { GameProps } from '../registry';
import { canFold, fold, met, par, sheet, SHEETS, type Edge, type Sheet } from './rules';

const KEYS: Record<string, Edge> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'top', ArrowDown: 'bottom' };
// The sheet sits under the scoreboard, in this box of the strip.
const BOX = { x: 20, y: 40, w: 360, h: 68 };

type Play = { round: number; first: Sheet; now: Sheet; best: number };
const deal = (round: number): Play => {
  const s = sheet(round);
  return { round, first: s, now: s, best: par(s) };
};

/** The sheet's place on the canvas: its cell size stays that of the whole sheet, so a fold shows it shrink. */
function layout(p: Play) {
  const cell = Math.min(BOX.w / p.first.w, BOX.h / p.first.h);
  const w = p.now.w * cell;
  const h = p.now.h * cell;
  return { cell, w, h, x: BOX.x + (BOX.w - w) / 2, y: BOX.y + (BOX.h - h) / 2 };
}

function paint(ctx: CanvasRenderingContext2D, ink: Ink, p: Play, picked: Edge, t: GameProps['t']) {
  const { cell, w, h, x, y } = layout(p);
  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = ink.muted;
  font(ctx, ink.body, 9);
  ctx.fillText(`${p.round + 1} / ${SHEETS.length}`, 12, 20);
  // The sheet: paper, ruled lines, a margin.
  ctx.fillStyle = ink.surface;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = ink.border;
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
  const r = Math.min(cell * 0.3, 6);
  p.now.marks.forEach(([mx, my], i) => {
    ctx.beginPath();
    ctx.arc(x + (mx + 0.5) * cell, y + (my + 0.5) * cell, i ? r : r * 0.6, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.fillStyle = ink.fg;
    ctx.strokeStyle = ink.fg;
    if (i) ctx.stroke();
    else ctx.fill();
  });
  ctx.fillStyle = ink.muted;
  font(ctx, ink.body, 9);
  ctx.textAlign = 'end';
  ctx.fillText(t.games.fold.edges[picked], W - 12, 20);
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

  useCanvasGame(canvas, running, (ctx, ink) => paint(ctx, ink, play, picked, t));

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
    const p = at(e, e.currentTarget);
    const { x, y, w, h } = layout(play);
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
