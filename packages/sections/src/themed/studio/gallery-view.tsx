'use client';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import { Lightbox, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { GalleryContent } from '../../gallery/schema';

/** The tile a masonry picture gets from its shape: wide, tall or mid. */
export type Shape = 'w' | 't' | 'm';
type Entry = { thumb: ReactNode; full: ReactNode; caption: string | undefined; shape: Shape };

/** How far an arrow key moves the carousel: on to the next picture the way the arrow points, so right to left flips it. */
export const stepOf = (key: string, rtl: boolean) =>
  key === 'ArrowRight' ? (rtl ? -1 : 1) : key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;

export function GalleryTiles({
  title,
  layout,
  entries: all,
  t,
  labelled,
  shell
}: {
  title: string;
  layout: GalleryContent['layout'];
  entries: Entry[];
  t: SectionStrings;
  /** Joins the picture's name and its caption, e.g. '{label}: {text}'. */
  labelled: string;
  shell: { previousPicture: string; nextPicture: string };
}) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  // Only the picked category (CategoryFilter); each keeps its index in the content list for data-pf-item.
  const inPick = useShown();
  const entries = all.map((e, item) => ({ ...e, item })).filter((e) => inPick(e.item));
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
    const by = stepOf(event.key, getComputedStyle(event.currentTarget).direction === 'rtl');
    if (!by) return;
    event.preventDefault();
    move(by, true);
  };

  const list = (
    <ul
      ref={carousel ? strip : undefined}
      className={carousel ? 'sb-strip' : 'sb-pics'}
      data-layout={layout}
      role="list"
      onKeyDown={carousel ? onKey : undefined}
      onScroll={
        carousel
          ? (e) => (at.current = Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))
          : undefined
      }
    >
      {entries.map((item, index) => (
        <li
          key={item.item}
          data-pf-item={item.item}
          className={carousel ? 'sb-slide' : 'sb-shot'}
          data-shape={carousel || layout === 'grid' ? undefined : item.shape}
        >
          <button
            type="button"
            className="sb-shot-btn"
            aria-label={
              item.caption
                ? fill(labelled, {
                    label: fill(t.openPicture, { n: index + 1, count: entries.length }),
                    text: plain(item.caption)
                  })
                : fill(t.openPicture, { n: index + 1, count: entries.length })
            }
            aria-haspopup="dialog"
            onClick={(event) => setOpen({ index, from: event.currentTarget })}
            onFocus={carousel ? () => show(index, false) : undefined}
          >
            {item.thumb}
          </button>
          {item.caption ? (
            <p className="st-meta sb-caption" aria-hidden dir="auto">
              {marks(item.caption)}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {carousel ? (
        <div className="sb-carousel">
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
        shots={entries.map((e) => ({ full: e.full, caption: e.caption === undefined ? undefined : marks(e.caption) }))}
        open={open}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
