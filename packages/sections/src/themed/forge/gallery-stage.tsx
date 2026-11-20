'use client';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { plain } from '@portfolioforge/schema/marks';
import { Lightbox, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import type { GalleryContent } from '../../gallery/schema';
import { marks } from '../../hero/rich';
import { Scene, SceneTitle } from './tier2-scene';

type Entry = { thumb: ReactNode; full: ReactNode; caption: string | undefined };

/** The carousel step of an arrow key: the strip runs the other way when the page reads from the end. */
export const stepFor = (key: string, rtl: boolean) => ({ ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 })[key];

export function GalleryStage({
  id,
  title,
  layout,
  entries: all,
  t,
  move
}: {
  id: string;
  title: string;
  layout: GalleryContent['layout'];
  entries: Entry[];
  t: SectionStrings;
  move: { back: string; next: string };
}) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  // Only the picked category (CategoryFilter); each keeps its index in the content list for data-pf-item.
  const inPick = useShown();
  const entries = all.map((e, item) => ({ ...e, item })).filter((e) => inPick(e.item));
  // The carousel's picture nearest the middle of the strip: lit and full size, the rest dim.
  const [picked, setOn] = useState(0);
  const on = Math.min(picked, Math.max(0, entries.length - 1));
  const strip = useRef<HTMLUListElement>(null);
  const carousel = layout === 'carousel';

  const nearest = () => {
    const ul = strip.current;
    if (!ul) return;
    const mid = ul.getBoundingClientRect().left + ul.clientWidth / 2;
    let best = 0;
    let gap = Infinity;
    [...ul.children].forEach((li, i) => {
      const r = li.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < gap) [best, gap] = [i, d];
    });
    setOn(best);
  };
  const go = (by: number) => {
    const next = Math.min(entries.length - 1, Math.max(0, on + by));
    const reduce =
      matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'none';
    strip.current?.children[next]?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: reduce ? 'auto' : 'smooth'
    });
    setOn(next);
  };

  return (
    <Scene layout={`gallery-${layout}`}>
      <SceneTitle id={id} title={title} />
      <ul
        ref={strip}
        className="fg-pictures"
        onScroll={carousel ? nearest : undefined}
        // The strip scrolls sideways: it takes focus, and the arrow keys move it a picture at a time.
        {...(carousel
          ? {
              tabIndex: 0,
              'aria-label': title,
              onKeyDown: (e: KeyboardEvent) => {
                const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
                const by = stepFor(e.key, rtl);
                if (by && e.target === e.currentTarget) {
                  e.preventDefault();
                  go(by);
                }
              }
            }
          : {})}
      >
        {entries.map((item, index) => (
          <li key={item.item} data-pf-item={item.item} data-on={carousel && on === index ? '' : undefined}>
            <button
              type="button"
              className="fg-frame"
              aria-label={`${fill(t.openPicture, { n: index + 1, count: entries.length })}${item.caption ? `: ${plain(item.caption)}` : ''}`}
              aria-haspopup="dialog"
              onClick={(event) => setOpen({ index, from: event.currentTarget })}
            >
              {item.thumb}
            </button>
            {item.caption ? (
              <p className="fg-cap" aria-hidden>
                {marks(item.caption)}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      {carousel && entries.length > 1 ? (
        <div className="fg-arrows">
          <button type="button" className="fg-arrow" aria-label={move.back} disabled={on === 0} onClick={() => go(-1)}>
            <ChevronLeftIcon aria-hidden className="rtl:rotate-180" />
          </button>
          <span className="forge-label tabular-nums" dir="ltr" aria-hidden>
            {on + 1} / {entries.length}
          </span>
          <button
            type="button"
            className="fg-arrow"
            aria-label={move.next}
            disabled={on === entries.length - 1}
            onClick={() => go(1)}
          >
            <ChevronRightIcon aria-hidden className="rtl:rotate-180" />
          </button>
        </div>
      ) : null}
      <Lightbox
        label={title}
        shots={entries.map((e) => ({ full: e.full, caption: e.caption && marks(e.caption) }))}
        open={open}
        onClose={() => setOpen(null)}
      />
    </Scene>
  );
}
