'use client';
import { useRef, useState, type ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from 'lucide-react';
import { cn, Panel, PanelHeading } from '@portfolioforge/themes/classic';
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

const control =
  'flex size-8 items-center justify-center rounded-full border border-line text-muted-foreground hover:bg-muted hover:text-foreground';

export function GalleryView({
  id,
  title,
  layout,
  entries
}: {
  id: string;
  title: string;
  layout: GalleryContent['layout'];
  entries: Entry[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  /** The open picture. The <dialog> itself gives Esc and puts the focus back on the picture's button. */
  const [active, setActive] = useState<number | null>(null);
  const entry = active === null ? undefined : entries[active];
  const move = (by: number) => setActive((i) => (i === null ? i : (i + by + entries.length) % entries.length));

  return (
    <Panel>
      <PanelHeading id={id} title={title} sup={entries.length} />

      <ul className={cn('p-4', LIST[layout])}>
        {entries.map((item, index) => (
          <li key={index} className={ITEM[layout]}>
            <button
              type="button"
              className="block w-full overflow-hidden rounded-lg border border-line transition-opacity duration-150 hover:opacity-80"
              aria-label={`Open picture ${index + 1} of ${entries.length}${item.caption ? `: ${item.caption}` : ''}`}
              aria-haspopup="dialog"
              onClick={() => {
                setActive(index);
                dialog.current?.showModal();
              }}
            >
              {item.thumb}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={title}
        className="m-auto w-[min(92vw,64rem)] rounded-lg border border-line bg-background p-0 text-foreground backdrop:bg-background/80"
        onClose={() => setActive(null)}
        // Only the backdrop is the dialog itself; everything inside is a child.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') move(-1);
          if (event.key === 'ArrowRight') move(1);
        }}
      >
        {entry && active !== null ? (
          <figure>
            <div className="flex items-center gap-2 border-b border-line px-4 py-2">
              <p className="flex-1 font-mono text-xs text-muted-foreground tabular-nums" aria-live="polite">
                {active + 1} / {entries.length}
              </p>
              {entries.length > 1 ? (
                <>
                  <button type="button" className={control} aria-label="Previous picture" onClick={() => move(-1)}>
                    <ChevronLeftIcon className="size-4" />
                  </button>
                  <button type="button" className={control} aria-label="Next picture" onClick={() => move(1)}>
                    <ChevronRightIcon className="size-4" />
                  </button>
                </>
              ) : null}
              <button type="button" className={control} aria-label="Close" onClick={() => dialog.current?.close()}>
                <XIcon className="size-4" />
              </button>
            </div>
            <div className="p-4">{entry.full}</div>
            {entry.caption ? (
              <figcaption className="border-t border-line px-4 py-3 text-sm text-pretty text-muted-foreground">
                {entry.caption}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
      </dialog>
    </Panel>
  );
}
