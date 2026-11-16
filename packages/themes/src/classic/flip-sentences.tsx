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

  useEffect(() => {
    if (!isInView || !turns) {
      return;
    }
    setAnimate(true);
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % children.length);
    }, 3000);
    return () => window.clearInterval(id);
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
