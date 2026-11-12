'use client';
import { RefObject, useEffect } from 'react';

/**
 * Elements under `root` that match `selector` and start below the fold get `data-wait`,
 * then `data-seen` when they scroll into view. The theme CSS hides and plays them.
 * Without JS nothing is marked, so nothing is hidden. `key` re-runs it on a page change.
 * `share` is how much of an element must be in view (0 to 1) before it plays: 0 is its first line.
 */
export function useReveal(root: RefObject<HTMLElement | null>, selector: string, key?: string, share = 0) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.removeAttribute('data-wait');
          entry.target.setAttribute('data-seen', '');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -24px 0px', threshold: share }
    );
    el.querySelectorAll(selector).forEach((target) => {
      const box = target.getBoundingClientRect();
      if (box.top + box.height * share < window.innerHeight) return;
      target.setAttribute('data-wait', '');
      io.observe(target);
    });
    return () => {
      io.disconnect();
      el.querySelectorAll('[data-wait]').forEach((target) => target.removeAttribute('data-wait'));
    };
  }, [root, selector, key, share]);
}
