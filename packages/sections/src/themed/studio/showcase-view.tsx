'use client';
import type { ReactNode } from 'react';

/** Every demo, as the reference shelf. Each item is drawn on the server. */
export function ShowcaseList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="st-entries" role="list">
      {items}
    </ul>
  );
}
