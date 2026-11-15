'use client';
import { useRef } from 'react';
import { H, SCALE, useCanvasGame, W } from '../canvas';
import type { GameProps } from '../registry';

/**
 * TODO(games worker B): a placeholder that keeps the GameProps contract and draws a still field. Replace it with
 * the Poster breaker (games-plan-2.md). It never calls onOver, so a round does not end in its first 3 seconds.
 */
export default function Breaker({ running, label, helpId }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useCanvasGame(canvas, running, (ctx, ink, { w, h }) => {
    ctx.fillStyle = ink.bg;
    ctx.fillRect(0, 0, w, h);
  });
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
      />
    </div>
  );
}
