'use client';
import { useEffect, useRef } from 'react';

/**
 * The animated page background (look.style.canvas). It reads data-canvas and data-motion from <html>,
 * so the builder preview can switch it live. It draws nothing with "none", with motion off, or when the
 * visitor asks for reduced motion, and it pauses while the tab is hidden.
 */
type Kind = 'particles' | 'stars' | 'waves' | 'rain';
const KINDS = new Set<string>(['particles', 'stars', 'waves', 'rain']);
const GLYPHS = '01<>/{}[]=+*#';

/** The person's canvas colour, or else the accent, as rgb(), read from a probe so it follows the palette and light or dark. */
function accent(probe: HTMLElement) {
  return getComputedStyle(probe).color || 'rgb(120 140 255)';
}

export function CanvasFx() {
  const ref = useRef<HTMLCanvasElement>(null);
  const probe = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const html = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let stop = () => {};

    const start = () => {
      stop();
      const kind = html.getAttribute('data-canvas') ?? 'none';
      const motion = html.getAttribute('data-motion');
      canvas.hidden = !KINDS.has(kind) || motion === 'none' || reduce.matches;
      if (canvas.hidden) return;
      // 30 frames a second, so each step is twice the old 60 fps step.
      const speed = (motion === 'lively' ? 1.6 : 1) * 2;
      // A soft background does not need sharp pixels; 1x keeps the cost low on slow devices.
      const dpr = 1;
      let w = 0;
      let h = 0;
      const resize = () => {
        w = innerWidth;
        h = innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      addEventListener('resize', resize);
      // Fewer points on small screens: the cost grows with the count.
      const count = Math.round(Math.min(90, (w * h) / 16000));
      const pts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.6 + 0.4,
        p: Math.random() * Math.PI * 2
      }));
      const cols = Math.ceil(w / 18);
      const drops = Array.from({ length: cols }, () => Math.random() * -50);
      let t = 0;
      let last = 0;
      let color = accent(probe.current!);

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (now - last < 32) return;
        // Time moves by the time that passed (in steps of the 32 ms frame), so a slow screen does not slow the motion;
        // capped, so a tab coming back does not jump.
        const step = 0.016 * speed * Math.min((now - last) / 32, 3);
        last = now;
        // Own colours change without an attribute change; read the accent again now and then.
        if (Math.floor(t * 4) !== Math.floor((t + step) * 4)) color = accent(probe.current!);
        t += step;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        if ((kind as Kind) === 'particles') {
          for (const a of pts) {
            a.x = (a.x + a.vx * speed + w) % w;
            a.y = (a.y + a.vy * speed + h) % h;
          }
          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
              const d = Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.y - pts[j]!.y);
              if (d < 120) {
                ctx.globalAlpha = (1 - d / 120) * 0.25;
                ctx.beginPath();
                ctx.moveTo(pts[i]!.x, pts[i]!.y);
                ctx.lineTo(pts[j]!.x, pts[j]!.y);
                ctx.stroke();
              }
            }
          }
          ctx.globalAlpha = 0.5;
          for (const a of pts) ctx.fillRect(a.x - 1, a.y - 1, 2, 2);
        } else if (kind === 'stars') {
          for (const a of pts) {
            ctx.globalAlpha = 0.25 + 0.35 * Math.sin(t * 2 + a.p) ** 2;
            ctx.beginPath();
            ctx.arc(a.x, (a.y + t * 6 * a.r) % h, a.r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (kind === 'waves') {
          ctx.lineWidth = 1;
          for (let k = 0; k < 4; k++) {
            ctx.globalAlpha = 0.18 + k * 0.05;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 12) {
              const y = h * (0.55 + k * 0.08) + Math.sin(x / (140 + k * 40) + t * (0.8 + k * 0.2)) * (18 + k * 6);
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        } else if (kind === 'rain') {
          ctx.font = '14px ui-monospace, monospace';
          ctx.globalAlpha = 0.32;
          for (let i = 0; i < drops.length; i++) {
            const y = drops[i]! * 18;
            ctx.fillText(GLYPHS[(i + Math.floor(t * 10)) % GLYPHS.length]!, i * 18, y);
            drops[i] = y > h && Math.random() > 0.975 ? 0 : drops[i]! + 0.25 * speed;
          }
        }
        ctx.globalAlpha = 1;
      };
      const visible = () => {
        cancelAnimationFrame(raf);
        if (!document.hidden) raf = requestAnimationFrame(frame);
      };
      visible();
      document.addEventListener('visibilitychange', visible);
      stop = () => {
        cancelAnimationFrame(raf);
        removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', visible);
      };
    };

    start();
    // The builder changes these attributes on the same page; follow them.
    const watch = new MutationObserver(start);
    watch.observe(html, { attributes: true, attributeFilter: ['data-canvas', 'data-motion', 'data-palette', 'class'] });
    reduce.addEventListener('change', start);
    return () => {
      stop();
      watch.disconnect();
      reduce.removeEventListener('change', start);
    };
  }, []);

  return (
    <>
      <span ref={probe} hidden style={{ color: 'var(--canvas-color, var(--colors-accent-400))' }} />
      <canvas ref={ref} hidden aria-hidden className="pointer-events-none fixed inset-0 -z-10 size-full" />
    </>
  );
}
