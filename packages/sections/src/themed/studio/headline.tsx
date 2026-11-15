'use client';
import { useEffect, useState } from 'react';

/**
 * The headline, and with more than one, the next one every 3 s. The words swap at once, with no fade: a half-faded
 * line is never on the page (a contrast check could catch it). Still with reduced motion or look.motion none.
 */
export function Headline({ lines }: { lines: string[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (lines.length < 2) return;
    const still = () =>
      matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'none';
    const id = window.setInterval(() => {
      if (!still()) setIndex((i) => (i + 1) % lines.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [lines.length]);
  return (
    <p className="st-headline" dir="auto">
      {lines[index % lines.length]}
    </p>
  );
}
