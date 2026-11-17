'use client';
import { useState, type ReactNode } from 'react';
import { cn, Lightbox, Panel, PanelHeading, type LightboxOpen } from '@portfolioforge/themes/classic';
import { plain } from '@portfolioforge/schema/marks';
import { marks } from '../hero/rich';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../fill';
import type { GalleryContent } from './schema';

/** A picture already drawn twice: small for the list and large for the open view. */
type Entry = { thumb: ReactNode; full: ReactNode; caption: string | undefined };

const LIST: Record<GalleryContent['layout'], string> = {
  grid: 'grid grid-cols-2 gap-2 sm:grid-cols-3',
  masonry: 'columns-2 gap-2 sm:columns-3',
  carousel: 'flex snap-x snap-mandatory gap-2 overflow-x-auto'
};
const ITEM: Record<GalleryContent['layout'], string> = {
  grid: '',
  masonry: 'mb-2 break-inside-avoid',
  carousel: 'shrink-0 snap-start'
};

export function GalleryView({
  id,
  title,
  layout,
  entries,
  t
}: {
  id: string;
  title: string;
  layout: GalleryContent['layout'];
  entries: Entry[];
  t: SectionStrings;
}) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);

  return (
    <Panel>
      <PanelHeading id={id} title={title} sup={entries.length} />

      <ul className={cn('p-4', LIST[layout])}>
        {entries.map((item, index) => (
          <li key={index} data-pf-item={index} className={ITEM[layout]}>
            <button
              type="button"
              className="block w-full overflow-hidden rounded-lg border border-line transition-opacity duration-150 hover:opacity-80"
              aria-label={`${fill(t.openPicture, { n: index + 1, count: entries.length })}${item.caption ? `: ${plain(item.caption)}` : ''}`}
              aria-haspopup="dialog"
              onClick={(event) => setOpen({ index, from: event.currentTarget })}
            >
              {item.thumb}
            </button>
          </li>
        ))}
      </ul>

      <Lightbox
        label={title}
        shots={entries.map((e) => ({ full: e.full, caption: e.caption && marks(e.caption) }))}
        open={open}
        onClose={() => setOpen(null)}
      />
    </Panel>
  );
}
