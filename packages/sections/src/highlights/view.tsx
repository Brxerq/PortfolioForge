'use client';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { PauseIcon, PlayIcon } from 'lucide-react';
import { Lightbox, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../fill';
import { marks } from '../hero/rich';

/** A picture already drawn twice: small for the strip and large for the open view. */
export type StripEntry = { thumb: ReactNode; full: ReactNode; caption: string | undefined; link: string | undefined };
export type StripProps = {
  title: string;
  entries: StripEntry[];
  t: SectionStrings;
  /** The names of the button that holds the strip and lets it go again. */
  pause: string;
  resume: string;
};

/** Pixels a second, by look.motion. */
const SPEED = { subtle: 32, lively: 64 };

/**
 * The pictures in one row. The server draws a still row to scroll. In the browser, with two or more pictures and
 * motion allowed (no reduced motion, look.motion not none), the row flows as a loop: copies of the list follow it
 * (hidden from screen readers and the keyboard), and one animation moves the row by one list's width. The loop holds
 * under the pointer, on keyboard focus, behind the open picture, in a hidden tab, off screen and on the button
 * (WCAG 2.2.2); held, it is the same row to scroll, at the place it stopped. A click opens the picture large.
 */
export function Strip({ title, entries, t, pause, resume }: StripProps) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  const [flows, setFlows] = useState(false);
  // Enough copies to fill the box however few the pictures are.
  const [copies, setCopies] = useState(1);
  const [stopped, setStopped] = useState(false);
  const stoppedNow = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const hold = useRef<(why: string, on: boolean) => void>(() => {});
  const many = entries.length > 1;

  // The builder changes data-motion while the page is open, so it is watched, like the visitor's own setting.
  useEffect(() => {
    if (!many) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const html = document.documentElement;
    const check = () => setFlows(!reduce.matches && html.dataset.motion !== 'none');
    check();
    reduce.addEventListener('change', check);
    const seen = new MutationObserver(check);
    seen.observe(html, { attributes: true, attributeFilter: ['data-motion'] });
    return () => {
      reduce.removeEventListener('change', check);
      seen.disconnect();
    };
  }, [many]);

  useEffect(() => {
    const b = box.current;
    const r = row.current;
    const first = r?.firstElementChild as HTMLElement | null;
    if (!flows || !b || !r || !first) return;
    // The row moves toward its start: left on a left-to-right page, right on a right-to-left one.
    const sign = getComputedStyle(b).direction === 'rtl' ? 1 : -1;
    const speed = SPEED[document.documentElement.dataset.motion === 'lively' ? 'lively' : 'subtle'];
    const why = new Set<string>(stoppedNow.current ? ['button'] : []);
    let run: Animation | undefined;
    let width = 0;
    /** How far the row has moved, in pixels: from the animation, or from the scroll while it is held. */
    const moved = () =>
      width ? (run ? (Number(run.currentTime ?? 0) / 1000) * speed : Math.abs(b.scrollLeft)) % width : 0;
    const start = (from: number) => {
      run?.cancel();
      run = undefined;
      width = first.offsetWidth;
      if (!width) return;
      setCopies(Math.max(1, Math.ceil(b.clientWidth / width)));
      b.style.overflowX = 'hidden';
      b.scrollLeft = 0;
      run = r.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${sign * width}px)` }], {
        duration: (width / speed) * 1000,
        iterations: Infinity
      });
      run.currentTime = ((from % width) / speed) * 1000;
    };
    /** Held: the same row, to scroll, at the place it stopped. */
    const stop = () => {
      const at = moved();
      run?.cancel();
      run = undefined;
      b.style.overflowX = 'auto';
      b.scrollLeft = -sign * at;
    };
    hold.current = (reason, on) => {
      const was = why.size > 0;
      if (on) why.add(reason);
      else why.delete(reason);
      if (why.size > 0 && !was) stop();
      else if (!why.size && was) start(moved());
    };
    if (why.size) stop();
    else start(0);

    const hidden = () => hold.current('hidden', document.hidden);
    document.addEventListener('visibilitychange', hidden);
    const seen = new IntersectionObserver((entries) =>
      hold.current('away', !entries[entries.length - 1]!.isIntersecting)
    );
    seen.observe(b);
    // Pictures load late and the page is resized: the loop keeps its place at the new width.
    const sized = new ResizeObserver(() => {
      if (run && first.offsetWidth !== width) start(moved());
    });
    sized.observe(first);
    sized.observe(b);
    return () => {
      hold.current = () => {};
      document.removeEventListener('visibilitychange', hidden);
      seen.disconnect();
      sized.disconnect();
      run?.cancel();
      b.style.overflowX = '';
      b.scrollLeft = 0;
    };
  }, [flows]);

  // The loop waits behind the open picture.
  useEffect(() => hold.current('open', open !== null), [open]);

  const name = (index: number, caption: string | undefined) =>
    `${fill(t.openPicture, { n: index + 1, count: entries.length })}${caption ? `: ${plain(caption)}` : ''}`;

  // A copy is inert, so a click on it lands here: the picture under the pointer opens, as its original would.
  const onCopy = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('button')) return;
    const { clientX: x, clientY: y } = event;
    for (const li of event.currentTarget.querySelectorAll<HTMLElement>('[data-copy] > li')) {
      const q = li.getBoundingClientRect();
      if (x < q.left || x > q.right || y < q.top || y > q.bottom) continue;
      const index = Number(li.dataset.at);
      const from = row.current?.querySelector<HTMLElement>(`[data-pf-item="${index}"] button`);
      if (from) setOpen({ index, from });
      return;
    }
  };

  const list = (copy?: number) => (
    <ul
      key={copy ?? 'list'}
      className="flex gap-2"
      // The gap after the last picture, so each list is exactly one turn of the loop.
      style={{ paddingInlineEnd: '0.5rem' }}
      {...(copy === undefined ? {} : { 'data-copy': '', 'aria-hidden': true, inert: true })}
    >
      {entries.map((item, index) => (
        <li
          key={index}
          className="shrink-0"
          // A wide picture on a narrow screen: the next one still shows beside it.
          style={{ maxWidth: '80vw' }}
          {...(copy === undefined ? { 'data-pf-item': index } : { 'data-at': index })}
        >
          <button
            type="button"
            className="block w-full overflow-hidden rounded-lg border border-line transition-opacity duration-150 hover:opacity-80"
            aria-label={name(index, item.caption)}
            aria-haspopup="dialog"
            onClick={(event) => setOpen({ index, from: event.currentTarget })}
          >
            {item.thumb}
          </button>
          {item.caption ? (
            <p
              aria-hidden
              dir="auto"
              className="text-xs text-muted-foreground"
              // No wider than its picture: the caption never sets the width of the item.
              style={{
                width: 0,
                minWidth: '100%',
                marginTop: '0.25rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {marks(item.caption)}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );

  return (
    <div style={{ position: 'relative' }}>
      {/* The click handler only catches a pointer on an inert copy: the keyboard reaches the originals. */}
      <div
        ref={box}
        data-highlights={flows ? 'flow' : 'still'}
        className="overflow-x-auto"
        onMouseEnter={() => hold.current('hover', true)}
        onMouseLeave={() => hold.current('hover', false)}
        onFocus={(event) => {
          // The keyboard only: a picture clicked with the mouse must not hold the loop after it closes.
          if (!event.target.matches(':focus-visible')) return;
          hold.current('focus', true);
          event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) hold.current('focus', false);
        }}
        onClick={onCopy}
      >
        <div ref={row} style={{ display: 'flex', width: 'max-content' }}>
          {list()}
          {flows ? Array.from({ length: copies }, (_, copy) => list(copy)) : null}
        </div>
      </div>
      {many ? (
        <button
          type="button"
          data-highlights-pause=""
          // Drawn from the first paint and hidden until the row flows: on a phone its row under the strip would
          // otherwise appear when the script starts and push the page down under a reader's finger.
          style={flows ? undefined : { visibility: 'hidden' }}
          // Over the strip's corner; on a phone the pictures are small, so it sits under the strip, at its end.
          className="absolute end-2 top-2 flex size-8 items-center justify-center rounded-full border border-line bg-background text-muted-foreground hover:bg-muted hover:text-foreground max-sm:static max-sm:ms-auto max-sm:mt-2"
          aria-label={stopped ? resume : pause}
          onClick={() => {
            stoppedNow.current = !stopped;
            setStopped(!stopped);
            hold.current('button', !stopped);
          }}
        >
          {stopped ? <PlayIcon aria-hidden className="size-4" /> : <PauseIcon aria-hidden className="size-4" />}
        </button>
      ) : null}
      <Lightbox
        label={title}
        shots={entries.map((e) => ({
          full: e.full,
          caption: e.link ? (
            <a className="link" href={e.link} target="_blank" rel="noopener noreferrer">
              {e.caption ? marks(e.caption) : new URL(e.link).hostname}
              <span className="sr-only">{t.newTab}</span>
            </a>
          ) : e.caption === undefined ? undefined : (
            marks(e.caption)
          )
        }))}
        open={open}
        onClose={() => setOpen(null)}
      />
    </div>
  );
}
