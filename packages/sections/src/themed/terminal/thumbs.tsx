'use client';
import { useState, type ReactNode } from 'react';
import { Lightbox, type LightboxOpen } from '@portfolioforge/themes/classic';

/** Small pictures in a row, in the terminal's two inks; a press opens one large, in full colour, in the lightbox. */
export function Thumbs({
  shots,
  label,
  names
}: {
  shots: { thumb: ReactNode; full: ReactNode }[];
  /** The dialog's name. */
  label: string;
  /** Each button's name. */
  names: string[];
}) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  return (
    <div>
      <ul className="term-thumbs">
        {shots.map((shot, i) => (
          <li key={i}>
            <button
              type="button"
              className="term-dither term-thumb"
              aria-label={names[i]}
              aria-haspopup="dialog"
              onClick={(event) => setOpen({ index: i, from: event.currentTarget })}
            >
              {shot.thumb}
              <span className="term-ink-a" aria-hidden />
              <span className="term-ink-b" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox label={label} shots={shots} open={open} onClose={() => setOpen(null)} />
    </div>
  );
}
