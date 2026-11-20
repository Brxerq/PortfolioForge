'use client';
import { useEffect, useRef, useState } from 'react';
import { countAt } from './count';

const DURATION = 1200;

/**
 * A number that counts up from zero when it scrolls into view.
 * It starts as the final number, so the page is right without JS, with reduced motion,
 * and for a number that is on screen when the page loads.
 */
export function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // page.css stops CSS animations for these two; a frame loop must stop itself.
    const still = () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.motion === 'none';
    if (still() || el.getBoundingClientRect().top < window.innerHeight) return;

    let frame = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      io.disconnect();
      // The visitor can turn motion off after the page loaded.
      if (still()) return;
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / DURATION);
        setProgress(p);
        if (p < 1) frame = requestAnimationFrame(step);
      };
      step(start);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      setProgress(1);
    };
  }, []);

  return (
    <span ref={ref}>
      {/* A screen reader gets the final number once, not every step. A copy of the text gets the one on screen. */}
      <span aria-hidden>
        {countAt(value, progress)}
        {suffix}
      </span>
      <span className="sr-only select-none">
        {value}
        {suffix}
      </span>
    </span>
  );
}
