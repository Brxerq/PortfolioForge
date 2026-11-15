'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** The medals row: a tab stop only while it scrolls sideways (a phone), so the arrow keys can move it. */
export function MedalRow({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const ul = row.current;
    if (!ul) return;
    const check = () => setScrolls(ul.scrollWidth > ul.clientWidth);
    check();
    const watch = new ResizeObserver(check);
    watch.observe(ul);
    return () => watch.disconnect();
  }, []);
  return (
    <ul ref={row} className="fg-medals" tabIndex={scrolls ? 0 : undefined} aria-label={label}>
      {children}
    </ul>
  );
}
