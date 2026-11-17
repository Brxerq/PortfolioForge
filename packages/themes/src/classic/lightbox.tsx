'use client';
import { useStrings } from './strings';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from 'lucide-react';

/** One picture drawn large, with an optional caption under it. */
export type LightboxShot = { full: ReactNode; caption?: ReactNode };
/** Which picture to open, and the control that opened it: the focus goes back there on close. */
export type LightboxOpen = { index: number; from: HTMLElement };

const control =
  'flex size-8 items-center justify-center rounded-full border border-line text-muted-foreground hover:bg-muted hover:text-foreground';

/**
 * The browser's own modal dialog for a set of pictures: Esc and the backdrop close it, the arrow keys and
 * buttons move through the pictures, and the focus goes back to the control that opened it.
 * Shared by the gallery section and the project rows. `onIndex` hears each move, so a carousel can follow.
 */
export function Lightbox({
  label,
  shots,
  open,
  onClose,
  onIndex
}: {
  label: string;
  shots: LightboxShot[];
  open: LightboxOpen | null;
  onClose: () => void;
  onIndex?: (index: number) => void;
}) {
  const strings = useStrings();
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const from = useRef<HTMLElement | null>(null);
  const many = shots.length > 1;
  const move = (by: number) => {
    const next = (at + by + shots.length) % shots.length;
    setAt(next);
    onIndex?.(next);
  };
  const shot = shots[at];

  useEffect(() => {
    const d = dialog.current;
    if (!d || !open) return;
    from.current = open.from;
    setAt(open.index);
    if (!d.open) d.showModal();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className="m-auto w-[min(92vw,64rem)] rounded-lg border border-line bg-background p-0 text-foreground backdrop:bg-background/80"
      onClose={() => {
        // Not every browser puts the focus on a button at a click, so the dialog cannot find the way back alone.
        from.current?.focus();
        onClose();
      }}
      // Only the backdrop is the dialog itself; everything inside is a child.
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (!many) return;
        // Right to left, the next picture is to the left.
        const back = getComputedStyle(event.currentTarget).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
        if (event.key === back) move(-1);
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') move(1);
      }}
    >
      {shot ? (
        <figure>
          <div className="flex items-center gap-2 border-b border-line px-4 py-2">
            <p className="flex-1 font-mono text-xs text-muted-foreground tabular-nums" aria-live="polite">
              {at + 1} / {shots.length}
            </p>
            {many ? (
              <>
                <button type="button" className={control} aria-label={strings.previousPicture} onClick={() => move(-1)}>
                  <ChevronLeftIcon className="size-4 rtl:-scale-x-100" />
                </button>
                <button type="button" className={control} aria-label={strings.nextPicture} onClick={() => move(1)}>
                  <ChevronRightIcon className="size-4 rtl:-scale-x-100" />
                </button>
              </>
            ) : null}
            <button
              type="button"
              className={control}
              aria-label={strings.close}
              onClick={() => dialog.current?.close()}
            >
              <XIcon className="size-4" />
            </button>
          </div>
          <div className="p-4">{shot.full}</div>
          {shot.caption ? (
            <figcaption className="border-t border-line px-4 py-3 text-sm text-pretty text-muted-foreground">
              {shot.caption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
    </dialog>
  );
}
