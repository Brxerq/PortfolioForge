'use client';
import { useEffect, type RefObject } from 'react';

/**
 * Marks the bar links that wrapped past the first row, or are wider than it (`data-cut`): the theme's CSS cuts that
 * row off and hides them, so Tab never lands on a link nobody sees. They stay in the command menu (Search).
 */
export function useCutLinks(list: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const items = [...box.children] as HTMLElement[];
    const mark = () => {
      const top = items[0]?.offsetTop ?? 0;
      const s = getComputedStyle(box);
      // A link wider than the room (the first one never wraps) would show cut in half.
      const room = box.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      for (const item of items) item.toggleAttribute('data-cut', item.offsetTop > top || item.offsetWidth > room);
    };
    // The list (the bar's room) and each link (its font) can change size.
    const ro = new ResizeObserver(mark);
    for (const el of [box, ...items]) ro.observe(el);
    return () => ro.disconnect();
  }, [list, key]);
}
