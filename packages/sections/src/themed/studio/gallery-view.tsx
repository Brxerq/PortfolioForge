'use client';
import { useRef, useState, type ReactNode } from 'react';
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import { Lightbox, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import type { GalleryContent } from '../../gallery/schema';
import { Sticker } from './tier2-board';

/** The tile a masonry picture gets from its shape: wide, tall or mid. */
export type Shape = 'w' | 't' | 'm';
type Entry = { thumb: ReactNode; full: ReactNode; caption: string | undefined; shape: Shape };

export function GalleryTiles({
  title,
  layout,
  entries,
  t,
  shell
}: {
  title: string;
  layout: GalleryContent['layout'];
  entries: Entry[];
  t: SectionStrings;
  shell: { previousPicture: string; nextPicture: string };
}) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  const strip = useRef<HTMLUListElement>(null);
  const carousel = layout === 'carousel';

  // One picture on: the strip moves by its own width, toward the end of the line in either direction.
  const move = (by: number) => {
    const ul = strip.current;
    if (!ul) return;
    const rtl = getComputedStyle(ul).direction === 'rtl';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ul.scrollBy({ left: by * ul.clientWidth * (rtl ? -1 : 1), behavior: reduce ? 'auto' : 'smooth' });
  };

  const list = (
    <ul ref={carousel ? strip : undefined} className={carousel ? 'sb-strip' : 'sb-items'}>
      {entries.map((item, index) => (
        <li
          key={index}
          data-pf-item={index}
          className={carousel ? 'sb-slide' : layout === 'grid' ? 'sb-shot sb-sq' : 'sb-shot'}
          data-tile={carousel ? undefined : layout === 'grid' ? 's' : item.shape}
        >
          <button
            type="button"
            className="sb-shot-btn"
            aria-label={`${fill(t.openPicture, { n: index + 1, count: entries.length })}${item.caption ? `: ${item.caption}` : ''}`}
            aria-haspopup="dialog"
            onClick={(event) => setOpen({ index, from: event.currentTarget })}
          >
            {item.thumb}
          </button>
          {item.caption ? (
            <Sticker className="sb-caption" aria-hidden>
              {item.caption}
            </Sticker>
          ) : null}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {carousel ? (
        <div data-tile="f" className="sb-carousel">
          {list}
          {entries.length > 1 ? (
            <div className="sb-carousel-nav">
              <button
                type="button"
                className="pf-btn sb-round"
                aria-label={shell.previousPicture}
                onClick={() => move(-1)}
              >
                <ArrowLeftIcon aria-hidden className="sb-flip" />
              </button>
              <button type="button" className="pf-btn sb-round" aria-label={shell.nextPicture} onClick={() => move(1)}>
                <ArrowRightIcon aria-hidden className="sb-flip" />
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        list
      )}
      <Lightbox
        label={title}
        shots={entries.map((e) => ({ full: e.full, caption: e.caption }))}
        open={open}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
