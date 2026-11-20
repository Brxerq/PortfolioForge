'use client';
import { useState, type ReactNode } from 'react';
import { cn, Lightbox, Panel, PanelHeading, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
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
  // Only the picked category; each keeps its index in the content list for data-pf-item.
  const shown = useShown();
  const list = entries.map((e, item) => ({ ...e, item })).filter((e) => shown(e.item));

  return (
    <Panel>
      <PanelHeading id={id} title={title} sup={list.length} />

      <ul className={cn('p-4', LIST[layout])}>
        {list.map((item, index) => (
          <li key={item.item} data-pf-item={item.item} className={ITEM[layout]}>
            <button
              type="button"
              className="block w-full overflow-hidden rounded-lg border border-line transition-opacity duration-150 hover:opacity-80"
              aria-label={`${fill(t.openPicture, { n: index + 1, count: list.length })}${item.caption ? `: ${plain(item.caption)}` : ''}`}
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
        shots={list.map((e) => ({ full: e.full, caption: e.caption && marks(e.caption) }))}
        open={open}
        onClose={() => setOpen(null)}
      />
    </Panel>
  );
}
