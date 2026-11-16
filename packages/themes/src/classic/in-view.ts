'use client';
import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether the element is on screen: true while at least `amount` of it shows (0, any part, by default). The same
 * answer as framer-motion's useInView, without loading framer-motion with the page.
 */
export function useInView(ref: RefObject<Element | null>, { amount = 0 }: { amount?: number } = {}) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      // One callback can hold several changes, oldest first: the last one is the element's state now.
      (entries) => setInView(!!entries.at(-1)?.isIntersecting),
      { threshold: amount }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, amount]);
  return inView;
}
