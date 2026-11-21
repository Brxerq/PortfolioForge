'use client';
import { useEffect, useRef } from 'react';

/**
 * Cursor effects (decor.pointer). Reads data-pointer and data-motion from <html> so the builder can
 * switch it live. Only for a fine pointer that can hover, never with reduced motion or motion "none".
 * - spotlight: a soft light follows the pointer (CSS, from --px/--py).
 * - crosshair: two thin guide lines cross at the pointer.
 * - magnetic: buttons lean a little toward the pointer.
 * - trail: a short fading trail of dots.
 */
const MAGNET = '.pf-btn, [data-classic] a:has(> svg:only-child)';

export function PointerFx() {
  const layer = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let stop = () => {};

    const start = () => {
      stop();
      const kind = html.getAttribute('data-pointer') ?? 'none';
      const on = kind !== 'none' && fine.matches && !reduce.matches && html.getAttribute('data-motion') !== 'none';
      layer.current!.hidden = !on || (kind !== 'spotlight' && kind !== 'crosshair');
      layer.current!.dataset.kind = kind;
      trail.current!.hidden = !on || kind !== 'trail';
      if (!on) return;
      // decor.pointer.intensity: 50 is the strength each effect was drawn at.
      const k = Number(html.getAttribute('data-pointer-strength') ?? 50) / 50;

      const dots: { x: number; y: number; a: number }[] = [];
      const ctx = trail.current!.getContext('2d');
      let raf = 0;
      let pulled: HTMLElement | null = null;
      // The trail's frame; it runs only while there are dots, and a move starts it again.
      let draw: (() => void) | null = null;

      const move = (e: PointerEvent) => {
        html.style.setProperty('--px', `${e.clientX}px`);
        html.style.setProperty('--py', `${e.clientY}px`);
        if (kind === 'trail') {
          dots.push({ x: e.clientX, y: e.clientY, a: 1 });
          if (!raf && draw) raf = requestAnimationFrame(draw);
        }
        if (kind === 'magnetic') {
          const el = (e.target as Element | null)?.closest<HTMLElement>(MAGNET) ?? null;
          if (pulled && pulled !== el) pulled.style.translate = '';
          pulled = el;
          if (el) {
            const r = el.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) * 0.25 * k;
            const dy = (e.clientY - (r.top + r.height / 2)) * 0.25 * k;
            el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
          }
        }
      };
      // The pointer left the window: a nudged button goes back to its place.
      const leave = () => {
        if (pulled) pulled.style.translate = '';
        pulled = null;
      };
      addEventListener('pointermove', move, { passive: true });
      html.addEventListener('pointerleave', leave);

      if (kind === 'trail' && ctx) {
        const c = trail.current!;
        const resize = () => {
          c.width = innerWidth;
          c.height = innerHeight;
        };
        resize();
        addEventListener('resize', resize);
        const color = getComputedStyle(c).color;
        draw = () => {
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.fillStyle = color;
          for (const d of dots) {
            d.a -= 0.04;
            ctx.globalAlpha = Math.min(1, Math.max(d.a, 0) * 0.6 * k);
            ctx.beginPath();
            ctx.arc(d.x, d.y, 3 * d.a + 1, 0, Math.PI * 2);
            ctx.fill();
          }
          while (dots.length && dots[0]!.a <= 0) dots.shift();
          if (dots.length > 60) dots.splice(0, dots.length - 60);
          raf = dots.length ? requestAnimationFrame(draw!) : 0;
        };
        stop = () => {
          cancelAnimationFrame(raf);
          removeEventListener('pointermove', move);
          html.removeEventListener('pointerleave', leave);
          removeEventListener('resize', resize);
        };
        return;
      }
      stop = () => {
        removeEventListener('pointermove', move);
        html.removeEventListener('pointerleave', leave);
        if (pulled) pulled.style.translate = '';
      };
    };

    start();
    const watch = new MutationObserver(start);
    watch.observe(html, {
      attributes: true,
      // class, data-mode and data-palette change the accent: start again so the trail reads its new colour.
      attributeFilter: ['data-pointer', 'data-pointer-strength', 'data-motion', 'class', 'data-mode', 'data-palette']
    });
    fine.addEventListener('change', start);
    reduce.addEventListener('change', start);
    return () => {
      stop();
      watch.disconnect();
      fine.removeEventListener('change', start);
      reduce.removeEventListener('change', start);
    };
  }, []);

  return (
    <>
      <div ref={layer} hidden aria-hidden className="pf-pointer pointer-events-none fixed inset-0 z-[55]" />
      <canvas
        ref={trail}
        hidden
        aria-hidden
        style={{ color: 'var(--colors-accent-400)' }}
        className="pointer-events-none fixed inset-0 z-[55] size-full"
      />
    </>
  );
}
