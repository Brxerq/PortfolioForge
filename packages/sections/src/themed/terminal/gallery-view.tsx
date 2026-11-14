'use client';
import { useState, type ReactNode } from 'react';
import { Lightbox, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { GalleryContent } from '../../gallery/schema';
import { fill } from '../../fill';

type Entry = { thumb: ReactNode; full: ReactNode; caption: string | undefined };
const file = (n: number) => `${String(n).padStart(2, '0')}.webp`;

/**
 * `ls pictures/`: dithered thumbs with a file name and the caption. `grid` and `masonry` list them all; `carousel`
 * shows one at a time with `[<] 3/24 [>]`. A thumb opens the shared lightbox in full colour.
 */
export function GalleryListing({
  title,
  layout,
  entries,
  t,
  previous,
  next
}: {
  title: string;
  layout: GalleryContent['layout'];
  entries: Entry[];
  t: SectionStrings;
  previous: string;
  next: string;
}) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  const [at, setAt] = useState(0);
  const carousel = layout === 'carousel';
  const move = (by: number) => setAt((i) => (i + by + entries.length) % entries.length);

  return (
    <>
      <ul className="term2-gallery" data-layout={layout}>
        {entries.map((item, index) => (
          // A carousel keeps every picture in the list (each is an item to edit) and shows the current one.
          <li key={index} data-pf-item={index} hidden={carousel && index !== at}>
            <button
              type="button"
              className="term2-thumb"
              aria-label={`${fill(t.openPicture, { n: index + 1, count: entries.length })}${item.caption ? `: ${item.caption}` : ''}`}
              aria-haspopup="dialog"
              onClick={(event) => setOpen({ index, from: event.currentTarget })}
            >
              {item.thumb}
            </button>
            <p className="term2-small" aria-hidden>
              <bdi dir="ltr" className="term-dim">
                {file(index + 1)}
              </bdi>{' '}
              {item.caption}
            </p>
          </li>
        ))}
      </ul>
      {carousel && entries.length > 1 ? (
        <p className="term2-pager">
          <button type="button" className="pf-btn" aria-label={previous} onClick={() => move(-1)}>
            <span className="term2-arrow">&lt;</span>
          </button>
          <bdi dir="ltr" aria-live="polite">
            {at + 1}/{entries.length}
          </bdi>
          <button type="button" className="pf-btn" aria-label={next} onClick={() => move(1)}>
            <span className="term2-arrow">&gt;</span>
          </button>
        </p>
      ) : null}
      <Lightbox
        label={title}
        shots={entries.map((e) => ({ full: e.full, caption: e.caption }))}
        open={open}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
