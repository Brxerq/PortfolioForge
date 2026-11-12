'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUpRightIcon, BoxIcon, ChevronLeftIcon, ChevronRightIcon, ChevronsUpDownIcon, XIcon } from 'lucide-react';
import { cn, IconTile, Panel, PanelHeading, ShowMore, Tag, Tooltip } from '@portfolioforge/themes/classic';
import type { ProjectItemData } from './schema';

const MAX = 5;
/** One gallery picture, drawn small for the row and large for the lightbox. */
type Shot = { thumb: ReactNode; full: ReactNode };
/** A project with its pictures already drawn. */
type Entry = { project: ProjectItemData; logo: ReactNode; cover: ReactNode; gallery: Shot[] };

/** The sticky header (3.5rem) plus a small gap. */
const TOP = 64;
let holds = 0;

/**
 * Rows that close above `row` pull it up, away from the pointer.
 * This scrolls the page back, but only as far as it must: the place where the row was stays inside the row.
 * When no row closes above, it does not scroll. A change from one row to the next keeps the page still.
 * `change` puts the new rows on the page. With `reveal`, the row also goes to the middle of the screen,
 * as far as the place where it was allows.
 */
function hold(row: Element, change: () => void, reveal: boolean) {
  const id = ++holds;
  const root = document.documentElement;
  const rect = row.getBoundingClientRect();
  const start = { top: rect.top + window.scrollY, bottom: rect.bottom, scroll: window.scrollY };
  const end = performance.now() + 450; // The row transition in classic.css is 360ms.
  const stop = new AbortController();
  // The scroll anchoring of the browser moves the page too. Only one of the two can do the work.
  root.style.overflowAnchor = 'none';
  stop.signal.addEventListener('abort', () => {
    if (id === holds) root.style.overflowAnchor = '';
  });
  // The visitor's own scroll wins.
  for (const type of ['wheel', 'touchmove', 'keydown']) {
    window.addEventListener(type, () => stop.abort(), { signal: stop.signal, passive: true });
  }
  const step = () => {
    if (id !== holds || stop.signal.aborted || !row.isConnected || performance.now() > end) return stop.abort();
    const now = row.getBoundingClientRect();
    const done = start.scroll - window.scrollY; // Scrolled back until now.
    const up = start.top - (now.top + window.scrollY); // How far the rows above pulled the row up.
    const middle = Math.max(TOP, (window.innerHeight + TOP - now.height) / 2); // Below the header.
    const want = Math.max(start.bottom - (now.bottom - done), reveal ? middle - (now.top - done) : 0);
    // Never more than `up`: then the row is back where it started.
    window.scrollBy({ top: done - Math.max(0, Math.min(want, up)), behavior: 'instant' });
    requestAnimationFrame(step);
  };
  change();
  // At once, not on the next frame: with reduced motion the rows are in their new places now,
  // and the next mouse move must find the row under the pointer.
  step();
}

export function ProjectsView({ id, title, entries }: { id: string; title: string; entries: Entry[] }) {
  const [more, setMore] = useState(false);
  /** The row the visitor opened. With none, the first row is open. */
  const [active, setActive] = useState<string | null>(null);
  /** The row under the mouse. A click on it must not close it. */
  const hovered = useRef<string | null>(null);
  /** Where the mouse was at its last move, in screen pixels. The window listener runs after the row's own. */
  const last = useRef({ x: NaN, y: NaN });
  useEffect(() => {
    const record = (event: PointerEvent) => {
      last.current = { x: event.screenX, y: event.screenY };
    };
    window.addEventListener('pointermove', record);
    return () => window.removeEventListener('pointermove', record);
  }, []);
  /** Two groups: products and platforms first, then the websites made for clients. */
  const main = entries.filter((e) => !e.project.client);
  const forClients = entries.filter((e) => e.project.client);
  const visible = more ? main : main.slice(0, MAX);
  /** Open at the start. It closes when the visitor opens a different row. */
  const first = entries[0]?.project.id;

  const isOpen = (row: string) => active === row || (active === null && row === first);

  /** Opens one row, or none. */
  const show = (row: string | null, el: Element) => {
    if (row === active) return;
    // The first row the visitor opens goes to the middle. After that, a change must not scroll.
    if (row) hold(el, () => flushSync(() => setActive(row)), active === null && row !== first);
    else setActive(null);
  };

  const list = (group: Entry[]) => (
    <ul>
      {group.map(({ project, logo, cover, gallery }) => (
        <li key={project.id} className="border-b border-line last:border-b-0">
          <ProjectItem
            project={project}
            logo={logo}
            cover={cover}
            gallery={gallery}
            open={isOpen(project.id)}
            onMouse={(event) => {
              // A scroll under a still mouse fires a move at the same place. It must not open rows.
              if (event.screenX === last.current.x && event.screenY === last.current.y) return;
              hovered.current = project.id;
              show(project.id, event.currentTarget);
            }}
            onOpen={(row) => show(project.id, row)}
            onPress={(row) => show(active === project.id && hovered.current !== project.id ? null : project.id, row)}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <Panel
      // The open row stays open when the mouse leaves, so the page does not move.
      onPointerLeave={() => {
        hovered.current = null;
      }}
    >
      <PanelHeading id={id} title={title} sup={entries.length} />

      {list(visible)}

      {main.length > MAX ? (
        <ShowMore
          className="screen-line-top"
          open={more}
          onToggle={() => {
            // "Show less" can remove the open row.
            if (more && main.slice(MAX).some((e) => e.project.id === active)) setActive(null);
            setMore(!more);
          }}
        />
      ) : null}

      {forClients.length > 0 ? (
        <div className="screen-line-top">
          <h3 className="px-4 pt-4 pb-1 text-sm font-semibold">Websites for clients</h3>
          {list(forClients)}
        </div>
      ) : null}
    </Panel>
  );
}

/** `cover` is the site's picture. It opens behind the row, and the text opens under it: see `.site` in classic.css. */
function ProjectItem({
  project,
  logo,
  cover,
  gallery,
  open,
  onMouse,
  onOpen,
  onPress
}: {
  project: ProjectItemData;
  logo: ReactNode;
  cover: ReactNode;
  gallery: Shot[];
  /** The picture and the text are open. */
  open: boolean;
  /** The mouse moved on the row. */
  onMouse: (event: React.PointerEvent<HTMLElement>) => void;
  /** The keyboard focus came to the row. */
  onOpen: (row: Element) => void;
  /** A click, a tap or the Enter key on the name. */
  onPress: (row: Element) => void;
}) {
  const text = `${project.id}-text`;

  return (
    <div
      className="site"
      data-open={open || undefined}
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse') onMouse(event);
      }}
      onFocus={(event) => {
        if (event.target.matches(':focus-visible')) onOpen(event.currentTarget);
      }}
    >
      <div
        className={cn(
          'relative isolate overflow-hidden',
          cover
            ? 'site-row'
            : 'transition-[background-color] duration-150 ease-out hover:bg-accent-muted has-[button:active]:bg-muted'
        )}
      >
        {cover ? (
          <>
            {cover}
            <span className="site-shade absolute inset-0 -z-[1]" aria-hidden />
            <div className="site-room" aria-hidden>
              <div className="min-h-0 overflow-hidden">
                <div className="h-64" />
              </div>
            </div>
          </>
        ) : null}

        <div className="flex items-center">
          <IconTile className="mx-4">{logo ?? <BoxIcon />}</IconTile>

          <div className="flex flex-1 items-center gap-2 border-l border-dashed border-line p-4">
            <div className="min-w-0 flex-1">
              <h3 className="leading-snug font-medium text-balance">
                <button
                  type="button"
                  className="text-left"
                  aria-expanded={open}
                  aria-controls={text}
                  onClick={(event) => onPress(event.currentTarget.closest('.site')!)}
                >
                  <span className="absolute inset-0" aria-hidden />
                  {project.title}
                </button>
              </h3>
              <p className="font-mono text-xs text-muted-foreground">{project.role}</p>
            </div>

            {project.link ? (
              <Tooltip label="Open site">
                <a
                  className="relative z-[1] flex size-8 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,currentColor_35%,transparent)] text-muted-foreground no-underline hover:text-foreground"
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} (opens in a new tab)`}
                >
                  <ArrowUpRightIcon className="size-4" />
                </a>
              </Tooltip>
            ) : null}

            <ChevronsUpDownIcon className="size-4 shrink-0 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Always rendered, so the descriptions are in the server-rendered HTML. CSS opens and closes it. */}
      <div id={text} className="site-text">
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-4 border-t border-line p-4">
            {project.description ? <p className="text-sm text-muted-foreground">{project.description}</p> : null}
            {gallery.length > 0 ? <Gallery title={project.title} shots={gallery} /> : null}
            {project.skills.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                {project.skills.map((skill) => (
                  <li key={skill} className="flex">
                    <Tag>{skill}</Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

const ROUND =
  'flex size-9 items-center justify-center rounded-full border border-line bg-background text-foreground hover:bg-muted';

/** Small pictures in a row. A click opens one large, in a dialog of the browser: Esc closes it. */
function Gallery({ title, shots }: { title: string; shots: Shot[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  /** The small picture that opened the dialog. The focus goes back to it. */
  const opener = useRef<HTMLButtonElement | null>(null);
  const [at, setAt] = useState(0);
  const many = shots.length > 1;
  const move = (by: number) => setAt((i) => (i + by + shots.length) % shots.length);

  return (
    // One box: the dialog must not take the spacing between the blocks of the row text.
    <div>
      <ul className="flex flex-wrap gap-2">
        {shots.map((shot, i) => (
          <li key={i} className="flex">
            <button
              type="button"
              className="size-16 overflow-hidden rounded-md border border-line"
              aria-label={`Open picture ${i + 1} of ${shots.length} of ${title}`}
              onClick={(event) => {
                opener.current = event.currentTarget;
                setAt(i);
                dialog.current?.showModal();
              }}
            >
              {shot.thumb}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="m-auto max-h-[95vh] max-w-[95vw] bg-transparent p-0 backdrop:bg-background/90"
        aria-label={`Pictures of ${title}`}
        // Not every browser puts the focus on a button at a click, so it cannot find the way back alone.
        onClose={() => opener.current?.focus()}
        onKeyDown={(event) => {
          if (!many) return;
          if (event.key === 'ArrowLeft') move(-1);
          if (event.key === 'ArrowRight') move(1);
        }}
      >
        <div className="flex flex-col items-center gap-3">
          {shots[at]?.full}
          <div className="flex items-center gap-2">
            {many ? (
              <>
                <button type="button" className={ROUND} aria-label="Previous picture" onClick={() => move(-1)}>
                  <ChevronLeftIcon className="size-4" />
                </button>
                <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
                  {at + 1} / {shots.length}
                </p>
                <button type="button" className={ROUND} aria-label="Next picture" onClick={() => move(1)}>
                  <ChevronRightIcon className="size-4" />
                </button>
              </>
            ) : null}
            <button type="button" className={ROUND} aria-label="Close" onClick={() => dialog.current?.close()}>
              <XIcon className="size-4" />
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
