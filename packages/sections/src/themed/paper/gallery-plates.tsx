'use client';
import { useState, type ReactNode } from 'react';
import { Lightbox, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import type { GalleryContent } from '../../gallery/schema';

type Entry = { thumb: ReactNode; full: ReactNode; caption: string | undefined };

export function GalleryPlates({
  title,
  layout,
  entries,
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
  // The carousel shows one plate; every plate stays in the list (hidden), so each keeps its data-pf-item.
  const [at, setAt] = useState(0);
  const carousel = layout === 'carousel';
  const move = (by: number) => setAt((i) => (i + by + entries.length) % entries.length);

  return (
    <>
      <ol className="p2-gallery" data-layout={layout}>
        {entries.map((item, index) => (
          <li key={index} data-pf-item={index} className="p2-entry" hidden={carousel && index !== at}>
            <figure className="p2-plate">
              <button
                type="button"
                className="p2-plate-button"
                aria-label={`${fill(t.openPicture, { n: index + 1, count: entries.length })}${item.caption ? `: ${item.caption}` : ''}`}
                aria-haspopup="dialog"
                onClick={(event) => setOpen({ index, from: event.currentTarget })}
              >
                {item.thumb}
              </button>
              <figcaption className="p2-label p2-caption" aria-hidden>
                <bdi dir="ltr" className="p2-figures">
                  {index + 1}
                </bdi>
                {item.caption ? <> {item.caption}</> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>

      {carousel && entries.length > 1 ? (
        <div className="p2-carousel-bar p2-label">
          <button type="button" className="p2-more" onClick={() => move(-1)}>
            <span aria-hidden className="p2-arrow">
              ←{' '}
            </span>
            {previous}
          </button>
          <p aria-live="polite" className="p2-figures">
            {fill(plate, { n: at + 1, count: entries.length })}
          </p>
          <button type="button" className="p2-more" onClick={() => move(1)}>
            {next}
            <span aria-hidden className="p2-arrow">
              {' '}
              →
            </span>
          </button>
        </div>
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
