'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRightIcon, BoxIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { Lightbox, ShowMore, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { Words } from '@portfolioforge/themes/words/forge';
import { fill } from '../../fill';
import type { ProjectItemData } from '../../projects/schema';
import { Tags } from './parts';

/** As Classic: the first 5 main projects, the rest behind "Show more"; the client sites after them. */
const MAX = 5;
/** Past this many projects the dots become a counter. */
const DOTS = 12;
type Shot = { thumb: ReactNode; full: ReactNode };
type Entry = { project: ProjectItemData; index: number; cover: ReactNode; gallery: Shot[] };

const reduced = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'none';

export function ForgeStrip({
  entries,
  t,
  words
}: {
  entries: Entry[];
  t: SectionStrings;
  words: Record<string, string>;
}) {
  const w = words as Words;
  const [more, setMore] = useState(false);
  const [focus, setFocus] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  const main = entries.filter((e) => !e.project.client);
  const list = [...(more ? main : main.slice(0, MAX)), ...entries.filter((e) => e.project.client)];
  const at = Math.min(focus, Math.max(0, list.length - 1));

  // The slab nearest the middle of the strip is the one in focus.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        const middle = box.left + box.width / 2;
        let best = 0;
        let gap = Infinity;
        [...el.children].forEach((li, i) => {
          const r = li.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - middle);
          if (d < gap) [best, gap] = [i, d];
        });
        setFocus(best);
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(list.length - 1, i));
    setFocus(next);
    strip.current?.children[next]?.scrollIntoView({
      behavior: reduced() ? 'instant' : 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  };
  const rtl = () => getComputedStyle(strip.current!).direction === 'rtl';

  return (
    <>
      <div
        className="forge-strip-wrap forge-bleed"
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          go(at + ((event.key === 'ArrowRight') !== rtl() ? 1 : -1));
          // The link that had focus is hidden with its slab: keep focus on the strip.
          if (event.target !== strip.current) strip.current?.focus({ preventScroll: true });
        }}
      >
        {/* Focusable itself, so the keys work and the scroller is reachable when no slab has a link. */}
        <ul ref={strip} className="forge-strip" tabIndex={0} aria-label={w.projectStrip}>
          {list.map(({ project, index, cover, gallery }, i) => (
            <li
              key={project.id}
              data-pf-item={index}
              data-focus={i === at || undefined}
              className="forge-proj"
              onClick={() => i !== at && go(i)}
            >
              <article className="forge-plinth forge-proj-slab">
                <div className="forge-proj-cover">{cover ?? <BoxIcon aria-hidden />}</div>
                <div className="forge-proj-text">
                  <h3>{project.title}</h3>
                  {project.role ? <p className="forge-label">{project.role}</p> : null}
                  <div className="forge-proj-more" id={`${project.id}-text`}>
                    {project.client ? <p className="forge-label">{t.forClients}</p> : null}
                    {project.description ? <p>{project.description}</p> : null}
                    {gallery.length ? <Gallery title={project.title} shots={gallery} t={t} /> : null}
                    <Tags items={project.skills} />
                    {project.link ? (
                      <a
                        className="forge-ghost"
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={fill(t.openProject, { title: project.title })}
                      >
                        {t.openSite} <ArrowUpRightIcon aria-hidden className="inline size-4" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
      {list.length > 1 ? (
        <div className="forge-strip-nav">
          <button
            type="button"
            className="forge-slot forge-arrow"
            aria-label={w.previousProject}
            disabled={at === 0}
            onClick={() => go(at - 1)}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          {list.length > DOTS ? (
            <p className="forge-label forge-counter" aria-live="polite">
              {String(at + 1).padStart(2, '0')} / {list.length}
            </p>
          ) : (
            <div className="forge-dots">
              {list.map(({ project }, i) => (
                <button
                  key={project.id}
                  type="button"
                  aria-label={fill(w.showProject, { n: i + 1, count: list.length })}
                  aria-pressed={i === at}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          )}
          <button
            type="button"
            className="forge-slot forge-arrow"
            aria-label={w.nextProject}
            disabled={at === list.length - 1}
            onClick={() => go(at + 1)}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      ) : null}
      {main.length > MAX ? <ShowMore open={more} onToggle={() => setMore(!more)} /> : null}
    </>
  );
}

/** Small pictures; a click opens one large in the shared lightbox. */
function Gallery({ title, shots, t }: { title: string; shots: Shot[]; t: SectionStrings }) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  return (
    <div>
      <ul className="forge-thumbs">
        {shots.map((shot, i) => (
          <li key={i}>
            <button
              type="button"
              aria-label={fill(t.openShot, { n: i + 1, count: shots.length, title })}
              aria-haspopup="dialog"
              onClick={(event) => setOpen({ index: i, from: event.currentTarget })}
            >
              {shot.thumb}
            </button>
          </li>
        ))}
      </ul>
      <Lightbox label={fill(t.picturesOf, { title })} shots={shots} open={open} onClose={() => setOpen(null)} />
    </div>
  );
}
