'use client';
import { useState, type ReactNode } from 'react';

/**
 * A list that shows its first `max` items, then a centred `⌄ 2 more` line for the rest, as the author's page folds its
 * list. Items are drawn on the server and passed in, so the closed rows are not in the first page (as in the kind's
 * own variant). `labels.more` holds `{n}`, the count of the rest. The button keeps .pf-btn, the button part, as Classic's
 * "Show more" does; Terminal draws it as text unless another button style is picked.
 */
export function More({
  items,
  max,
  tail = [],
  className,
  labels
}: {
  items: ReactNode[];
  /** Rows after the folded ones that always show (Classic's own second list). */
  tail?: ReactNode[];
  max: number;
  className?: string;
  labels: { more: string; less: string };
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ul className={className}>
        {open ? items : items.slice(0, max)}
        {tail}
      </ul>
      {items.length > max ? (
        <p className="term-more-line">
          <button type="button" className="pf-btn term-more" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="term-more-sign" aria-hidden>
              {open ? '⌃' : '⌄'}
            </span>{' '}
            {open ? labels.less : labels.more.replace('{n}', String(items.length - max))}
          </button>
        </p>
      ) : null}
    </>
  );
}
