'use client';
import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react';

const noChange = () => () => {};
// False in the static HTML and while it hydrates: without JavaScript the carousel lists every picture.
const useMounted = () =>
  useSyncExternalStore(
    noChange,
    () => true,
    () => false
  );
import { Lightbox, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import { plain } from '@portfolioforge/schema/marks';
import type { SectionStrings } from '@portfolioforge/themes';
import type { GalleryContent } from '../../gallery/schema';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';

type Entry = { thumb: ReactNode; full: ReactNode; caption: string | undefined };

/**
 * Dithered thumbs, each with its caption. `grid` and `masonry` list them all; `carousel`
 * shows one at a time with `[<] 3/24 [>]`. A thumb opens the shared lightbox in full colour.
 */
export function GalleryListing({
  title,
  layout,
  entries: all,
  t,
  previous,
  next,
  dir,
  keys
}: {
  title: string;
  layout: GalleryContent['layout'];
  entries: Entry[];
  t: SectionStrings;
  previous: string;
  next: string;
  dir: 'ltr' | 'rtl';
  /** How the arrow keys turn the carousel, for a screen reader. */
  keys: string;
}) {
  const hintId = useId();
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  // Only the picked category (CategoryFilter); each keeps its index in the content list for data-pf-item.
  const inPick = useShown();
  const entries = all.map((e, item) => ({ ...e, item })).filter((e) => inPick(e.item));
  const [picked, setAt] = useState(0);
  // A filter can leave fewer pictures than the one on show.
  const at = Math.min(picked, Math.max(0, entries.length - 1));
  const carousel = layout === 'carousel';
  const mounted = useMounted();
  const list = useRef<HTMLUListElement>(null);
  const move = (by: number) => setAt((at + by + entries.length) % entries.length);

  return (
    <>
      <ul ref={list} className="term2-gallery" data-layout={layout}>
        {entries.map((item, index) => (
          // A carousel keeps every picture in the list (each is an item to edit) and shows the current one.
          <li key={item.item} data-pf-item={item.item} hidden={carousel && mounted && index !== at}>
            <button
              type="button"
              className="term-dither term2-thumb"
              aria-label={`${fill(t.openPicture, { n: index + 1, count: entries.length })}${item.caption ? `: ${plain(item.caption)}` : ''}`}
              aria-haspopup="dialog"
              onClick={(event) => setOpen({ index, from: event.currentTarget })}
            >
              {item.thumb}
              <span className="term-ink-a" aria-hidden />
              <span className="term-ink-b" aria-hidden />
            </button>
            {item.caption ? (
              <p className="term2-small" aria-hidden>
                {marks(item.caption)}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      {carousel && entries.length > 1 ? (
        // On the pager's buttons the arrow keys turn it too (mirrored right to left); the focus stays on the button.
        <p
          className="term2-pager"
          onKeyDown={(e: KeyboardEvent) => {
            const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!by) return;
            e.preventDefault();
            move(dir === 'rtl' ? -by : by);
          }}
        >
          <span id={hintId} className="sr-only">
            {keys}
          </span>
          <button
            type="button"
            className="pf-btn"
            aria-label={previous}
            aria-describedby={hintId}
            onClick={() => move(-1)}
          >
            <span className="term2-arrow">&lt;</span>
          </button>
          <bdi dir="ltr" aria-live="polite">
            {at + 1}/{entries.length}
          </bdi>
          <button type="button" className="pf-btn" aria-label={next} aria-describedby={hintId} onClick={() => move(1)}>
            <span className="term2-arrow">&gt;</span>
          </button>
        </p>
      ) : null}
      <Lightbox
        label={title}
        shots={entries.map((e) => ({ full: e.full, caption: e.caption && marks(e.caption) }))}
        open={open}
        onClose={() => {
          setOpen(null);
          // The carousel followed the lightbox, so the thumb that opened it may be hidden: focus the one shown.
          if (carousel) list.current?.querySelector<HTMLElement>('li:not([hidden]) button')?.focus();
        }}
        onIndex={carousel ? setAt : undefined}
      />
    </>
  );
}
