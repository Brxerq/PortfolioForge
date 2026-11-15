'use client';
import { useState, type ReactNode } from 'react';

/**
 * A list that shows its first `max` items, then a `| more` button for the rest. Items are drawn on the server and
 * passed in, so the closed rows are not in the first page (as in the kind's own variant).
 */
export function More({
  items,
  max,
  className,
  labels
}: {
  items: ReactNode[];
  max: number;
  className?: string;
  labels: { more: string; less: string };
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ul className={className}>{open ? items : items.slice(0, max)}</ul>
      {items.length > max ? (
        <p>
          <button type="button" className="term-more pf-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? labels.less : labels.more}
          </button>
        </p>
      ) : null}
    </>
  );
}
