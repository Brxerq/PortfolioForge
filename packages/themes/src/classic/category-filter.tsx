'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { categoriesOf } from './categories';
import { useStrings } from './strings';

const Shown = createContext<(index: number) => boolean>(() => true);

/** Whether item `index` of the section's list is in the picked category. Always true without a filter. */
export const useShown = () => useContext(Shown);

/**
 * Filter buttons over a gallery or projects list (`category` on each item). A layout drawn in the browser reads
 * `useShown` and leaves the other items out, so its lightbox, counts and "Show more" see only the picked ones.
 * A layout drawn on the server cannot read it, so its top-level `data-pf-item` elements are hidden here instead.
 * Without JavaScript every item shows.
 */
export function CategoryFilter({ categories, children }: { categories: (string | undefined)[]; children: ReactNode }) {
  const strings = useStrings();
  const [picked, setPicked] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const shown = (index: number) => picked === null || categories[index] === picked;

  // Paper shows every item: the pick is dropped before the print is drawn.
  useEffect(() => {
    const all = () => flushSync(() => setPicked(null));
    window.addEventListener('beforeprint', all);
    return () => window.removeEventListener('beforeprint', all);
  }, []);

  useEffect(() => {
    for (const el of box.current?.querySelectorAll<HTMLElement>('[data-pf-item]') ?? []) {
      if (el.parentElement?.closest('[data-pf-item]')) continue;
      // A style, not `hidden`: a display class on the item would win over the attribute.
      el.style.display = shown(Number(el.dataset.pfItem)) ? '' : 'none';
    }
  });

  const button = (label: string, value: string | null) => (
    <button
      key={label}
      type="button"
      data-slot="tag"
      aria-pressed={picked === value}
      onClick={() => setPicked(value)}
      className="prism inline-flex min-h-8 items-center rounded-md px-3 py-1 text-sm text-muted-foreground aria-pressed:font-semibold aria-pressed:text-foreground aria-pressed:underline aria-pressed:underline-offset-4"
    >
      {label}
    </button>
  );

  return (
    <div ref={box}>
      <div className="pf-filter mb-3 flex flex-wrap gap-2" role="group" aria-label={strings.filterBy}>
        {button(strings.allItems, null)}
        {categoriesOf(categories).map((c) => button(c, c))}
      </div>
      <Shown.Provider value={shown}>{children}</Shown.Provider>
    </div>
  );
}
