'use client';
import { type KeyboardEvent, useRef } from 'react';
import { useCanvasLoop } from './canvas';
import type { GameProps } from './registry';

const TAU = Math.PI * 2;
const HIT = 0.16; // radians: how close a block must be to hit the runner

type Block = { a: number; ring: 0 | 1; passed: boolean };

/**
 * A runner goes round two rings. Blocks sit on the rings; the runner switches ring to miss them. Each block
 * passed is a point, and the runner speeds up. One hit ends the round.
 */
export default function Orbit({ running, onScore, onOver, label }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef({ a: 0, ring: 1 as 0 | 1, speed: 1.4, blocks: [] as Block[], score: 0, done: false, wait: 1.5 });

  useCanvasLoop(canvas, running, (ctx, dt, w, h, ink) => {
    const g = s.current;
    if (!g.done && dt > 0) {
      g.a = (g.a + g.speed * dt) % TAU;
      g.wait -= dt;
      // A new block a little more than half a turn ahead, on a random ring.
      if (g.wait <= 0 && g.blocks.length < 6) {
        g.blocks.push({
          a: (g.a + Math.PI * (0.8 + Math.random() * 0.6)) % TAU,
          ring: Math.random() < 0.5 ? 0 : 1,
          passed: false
        });
        g.wait = Math.max(0.5, 1.3 - g.score * 0.04);
      }
      for (const b of g.blocks) {
        const ahead = (b.a - g.a + TAU) % TAU;
        if (ahead < HIT || ahead > TAU - HIT) {
          if (b.ring === g.ring) {
            g.done = true;
            onOver();
            break;
          }
        } else if (ahead > TAU - 0.6 && !b.passed) {
          // Just behind the runner: it got past.
          b.passed = true;
          g.speed += 0.04;
          onScore(++g.score);
        }
      }
      // A passed block leaves once it is well behind.
      g.blocks = g.blocks.filter((b) => !b.passed || (b.a - g.a + TAU) % TAU > TAU - 1);
    }
    // A little below the middle: the scoreboard sits on top of the field.
    const cx = w / 2;
    const cy = h * 0.58;
    const r = [h * 0.2, h * 0.34];
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    ctx.strokeStyle = ink.line;
    for (const radius of r) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TAU);
      ctx.stroke();
    }
    const at = (a: number, ring: 0 | 1, size: number) =>
      ctx.fillRect(cx + Math.cos(a) * r[ring]! - size / 2, cy + Math.sin(a) * r[ring]! - size / 2, size, size);
    ctx.fillStyle = ink.muted;
    for (const b of g.blocks) at(b.a, b.ring, 10);
    ctx.fillStyle = ink.accent;
    at(g.a, g.ring, 12);
  });

  const flip = () => {
    if (running) s.current.ring = s.current.ring ? 0 : 1;
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    flip();
  };

  return (
    <div className="pf-game-play">
      <canvas
        ref={canvas}
        className="pf-game-canvas"
        tabIndex={0}
        role="img"
        aria-label={label}
        onKeyDown={key}
        onPointerDown={flip}
      />
      <div className="pf-game-pad">
        <button type="button" className="pf-button" disabled={!running} onClick={flip}>
          Switch
        </button>
      </div>
    </div>
  );
}
