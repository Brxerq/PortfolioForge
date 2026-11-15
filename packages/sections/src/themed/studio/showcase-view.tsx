'use client';
import { useState, type ReactNode } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';

const MAX = 3;

/** The first three demos until "Show more", as in Classic. Each item is drawn on the server. */
export function ShowcaseList({ items }: { items: ReactNode[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ul className="st-works st-works-text" role="list">
        {open ? items : items.slice(0, MAX)}
      </ul>
      {items.length > MAX ? (
        <div className="st-after">
          <ShowMore open={open} onToggle={() => setOpen((v) => !v)} />
        </div>
      ) : null}
    </>
  );
}
