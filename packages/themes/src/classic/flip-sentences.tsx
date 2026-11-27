'use client';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { cn } from './cn';
import { useInView } from './in-view';

export const LINE = 'min-w-0 w-full font-mono text-sm text-balance text-muted-foreground';

// framer-motion loads once the lines show, before the first turn: the page draws the first line without it.
// A failed fetch (offline, an old page after a redeploy) keeps the lines turning without motion.
const FlipMotion = lazy(() =>
  import('./flip-motion').catch(() => ({
    default: ({ line }: { line: string; index: number }) => <p className={LINE}>{line}</p>
  }))
);

const motionOff = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'none';

/**
 * Shows line 1, 2, ... of `count` every 3 s and rests on the first one (`show(0)`) after one round, at once on any
 * key, press or scroll (the visitor's first move is the pause, WCAG 2.2.2), and when motion goes off: reduced
 * motion or look.motion "none", read on each turn as the builder can switch it live. Returns the stop, or nothing
 * when motion is off from the start.
 */
export function startTurns(count: number, show: (index: number) => void): (() => void) | undefined {
  if (motionOff()) return;
  let n = 0;
  const moves = ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const;
  const stop = () => {
    window.clearInterval(id);
    for (const m of moves) window.removeEventListener(m, halt);
  };
  const halt = () => {
    stop();
    show(0);
  };
  const id = window.setInterval(() => {
    n += 1;
    if (motionOff() || n >= count) halt();
    else show(n);
  }, 3000);
  for (const m of moves) window.addEventListener(m, halt, { once: true, passive: true });
  return stop;
}

export function FlipSentences({
  children,
  className,
  ...props
}: Omit<React.ComponentProps<'div'>, 'children'> & { children: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref);
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(false);
  const turns = children.length > 1;
  const over = useRef(false); // one round per page view

  useEffect(() => {
    if (!isInView || !turns || over.current) {
      return;
    }
    const stop = startTurns(children.length, (i) => {
      setIndex(i);
      if (i === 0) over.current = true;
    });
    if (stop) setAnimate(true);
    return stop;
  }, [isInView, turns, children.length]);

  const still = <p className={LINE}>{children[index]}</p>;
  return (
    <div ref={ref} className={cn('flex items-center overflow-hidden', className)} {...props}>
      {animate ? (
        <Suspense fallback={still}>
          <FlipMotion line={children[index]!} index={index} />
        </Suspense>
      ) : (
        still
      )}
    </div>
  );
}
