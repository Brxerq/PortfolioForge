'use client';
import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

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
import { fill } from '../../fill';
import type { GalleryContent } from '../../gallery/schema';
import { marks } from '../../hero/rich';

type Entry = { thumb: ReactNode; full: ReactNode; caption: string | undefined };

export function GalleryPlates({
  title,
  layout,
  entries: all,
  t,
  plate,
  previous,
  next
}: {
  title: string;
  layout: GalleryContent['layout'];
  entries: Entry[];
  t: SectionStrings;
  plate: string;
  previous: string;
  next: string;
}) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  // Only the picked category (CategoryFilter); each keeps its index in the content list for data-pf-item.
  const inPick = useShown();
  const entries = all.map((e, item) => ({ ...e, item })).filter((e) => inPick(e.item));
  // The carousel shows one plate; every plate stays in the list (hidden), so each keeps its data-pf-item.
  const [at, setAt] = useState(0);
  const carousel = layout === 'carousel';
  const mounted = useMounted();
  const list = useRef<HTMLOListElement>(null);
  // Plates removed in the builder can leave `at` past the end: show the last one then.
  const shown = Math.max(0, Math.min(at, entries.length - 1));
  const move = (by: number) => {
    if (entries.length) setAt((shown + by + entries.length) % entries.length);
  };

  return (
    <>
      <ol ref={list} className="p2-gallery" data-layout={layout}>
        {entries.map((item, index) => (
          <li key={item.item} data-pf-item={item.item} hidden={carousel && mounted && index !== shown}>
            <figure className="pp-plate">
              <button
                type="button"
                className="p2-plate-button"
                aria-label={`${fill(t.openPicture, { n: index + 1, count: entries.length })}${item.caption ? `: ${plain(item.caption)}` : ''}`}
                aria-haspopup="dialog"
                onClick={(event) => setOpen({ index, from: event.currentTarget })}
              >
                {item.thumb}
              </button>
              {item.caption ? (
                <figcaption className="pp-label" aria-hidden>
                  {marks(item.caption)}
                </figcaption>
              ) : null}
            </figure>
          </li>
        ))}
      </ol>

      {carousel && entries.length > 1 ? (
        <div className="pp-label p2-carousel-bar">
          <button type="button" className="p2-turn" onClick={() => move(-1)}>
            <span aria-hidden className="pp-arrow p2-arrow">
              ←{' '}
            </span>
            {previous}
          </button>
          <p aria-live="polite">{fill(plate, { n: shown + 1, count: entries.length })}</p>
          <button type="button" className="p2-turn" onClick={() => move(1)}>
            {next}
            <span aria-hidden className="pp-arrow p2-arrow">
              {' '}
              →
            </span>
          </button>
        </div>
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
