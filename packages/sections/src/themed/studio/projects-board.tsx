'use client';
import { useState, type ReactNode } from 'react';
import { ArrowUpRightIcon, ImagesIcon } from 'lucide-react';
import { Lightbox, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ProjectItemData } from '../../projects/schema';
import { Board, HeadTile, away, countOf, host, tile, type Units } from './kit';

/** The lead tile and two rows of three show first; the rest wait behind "Show all". */
export const SHOWN = 7;
type Shot = { thumb: ReactNode; full: ReactNode };
type Entry = { project: ProjectItemData; index: number; cover: ReactNode; gallery: Shot[] };

/**
 * The tiles shown before "Show all": own projects first, then client work, at most `SHOWN`. Client work stays in view
 * and the own projects after the first few fold, as the kind's own variant folds them.
 */
export function folded<T extends { project: { client: boolean } }>(entries: T[]) {
  const own = entries.filter((e) => !e.project.client);
  const clients = entries.filter((e) => e.project.client);
  return [...own.slice(0, Math.max(1, SHOWN - clients.length)), ...clients].slice(0, SHOWN);
}

export function ProjectBoard({
  ctx,
  entries: all,
  t,
  more,
  fewer,
  inks,
  units
}: {
  ctx: { headingId: string; title: string; number?: number };
  entries: Entry[];
  t: SectionStrings;
  /** "Show all {count} sites" */
  more: string;
  fewer: string;
  inks: number;
  /** The count pill's words ("13 sites"). */
  units: Units;
}) {
  const [open, setOpen] = useState(false);
  // Only the picked category (CategoryFilter); each entry keeps its index for data-pf-item.
  const inPick = useShown();
  const entries = all.filter((e) => inPick(e.index));
  const ordered = [...entries.filter((e) => !e.project.client), ...entries.filter((e) => e.project.client)];
  const shown = open ? ordered : folded(ordered);
  const list = `${ctx.headingId.replace(/-title$/, '')}-list`;
  return (
    <Board>
      <HeadTile ctx={ctx} count={countOf(entries.length, units)} />
      <ul id={list} className="st-sites" role="list">
        {shown.map((e, i) => (
          <Site key={e.project.id} entry={e} ink={tile(i, inks)} lead={i === 0} t={t} />
        ))}
      </ul>
      {ordered.length > SHOWN ? (
        <div className="st-after">
          <button
            type="button"
            className="pf-btn st-cta st-show-all"
            aria-expanded={open}
            aria-controls={list}
            onClick={() => setOpen(!open)}
          >
            {open ? fewer : fill(more, { count: ordered.length })}
          </button>
        </div>
      ) : null}
    </Board>
  );
}

/**
 * A site: its home page in a browser frame, then the label, the title, the description, and the host with a round
 * arrow at the foot. The whole tile is one link, named by its title. The lead tile is filled with the first ink; the
 * others are paper and show their ink on the arrow, and fill with it on hover.
 */
function Site({
  entry: { project, index, cover, gallery },
  ink,
  lead,
  t
}: {
  entry: Entry;
  ink: string;
  lead: boolean;
  t: SectionStrings;
}) {
  const kicker = [project.client ? t.forClients : project.category, project.role].filter(Boolean).join(' · ');
  const name = plain(project.title);
  const out = project.link ? away(project.link) : {};
  return (
    <li
      data-pf-item={index}
      className="st-tile st-site"
      {...(lead ? { 'data-tile': '1' } : { 'data-hue': ink })}
      data-plain={cover ? undefined : ''}
    >
      {cover ? <div className="st-shot">{cover}</div> : null}
      <div className="st-site-body">
        {kicker ? (
          <p className="st-label" dir="auto">
            {kicker}
          </p>
        ) : null}
        <h3 className="st-site-title">
          {project.link ? (
            <a href={project.link} className="st-cover" {...out}>
              <bdi>{marks(project.title)}</bdi>
              {out.target ? <span className="sr-only">{t.newTab}</span> : null}
            </a>
          ) : (
            <bdi>{marks(project.title)}</bdi>
          )}
        </h3>
        {project.description ? (
          <p className="st-site-text" dir="auto">
            {marks(project.description)}
          </p>
        ) : null}
        {project.skills.length ? (
          <p className="st-plain" dir="auto">
            <bdi>{project.skills.join(' · ')}</bdi>
          </p>
        ) : null}
        {gallery.length || project.link ? (
          <div className="st-site-foot">
            {gallery.length ? <Gallery title={name} shots={gallery} t={t} /> : null}
            {project.link ? (
              <>
                <span className="st-host" dir="ltr">
                  {host(project.link)}
                </span>
                <span className="st-round" aria-hidden="true">
                  <ArrowUpRightIcon className="st-flip-x size-5" />
                </span>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

/** The project's own pictures: a button over the tile's link opens them in the shared lightbox. */
function Gallery({ title, shots, t }: { title: string; shots: Shot[]; t: SectionStrings }) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  const label = fill(t.picturesOf, { title });
  return (
    <>
      <button
        type="button"
        className="st-pics"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={(event) => setOpen({ index: 0, from: event.currentTarget })}
      >
        <ImagesIcon aria-hidden className="size-5" />
        <span aria-hidden="true">{shots.length}</span>
      </button>
      <Lightbox label={label} shots={shots} open={open} onClose={() => setOpen(null)} />
    </>
  );
}
