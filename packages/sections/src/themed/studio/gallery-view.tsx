'use client';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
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

  // The picture in view: the buttons and the arrow keys move one picture on, and the focus goes with it.
  const at = useRef(0);
  const show = (index: number, focus: boolean) => {
    const ul = strip.current;
    const li = ul?.children[index] as HTMLElement | undefined;
    if (!ul || !li) return;
    at.current = index;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // inline: start follows the page's direction; block: nearest leaves the page where it is while the strip is seen.
    li.scrollIntoView({ inline: 'start', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    if (focus) li.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  };
  const move = (by: number, focus = false) => show(Math.min(entries.length - 1, Math.max(0, at.current + by)), focus);
  const onKey = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    move((event.key === 'ArrowRight') !== rtl ? 1 : -1, true);
  };

  const list = (
    <ul
      ref={carousel ? strip : undefined}
      className={carousel ? 'sb-strip' : 'sb-items'}
      onKeyDown={carousel ? onKey : undefined}
      onScroll={
        carousel
          ? (e) => (at.current = Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))
          : undefined
      }
    >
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
            onFocus={carousel ? () => show(index, false) : undefined}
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
