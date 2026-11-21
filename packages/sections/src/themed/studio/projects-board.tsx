'use client';
import { useRef, useState, type ReactNode } from 'react';
import { ArrowUpRightIcon, XIcon } from 'lucide-react';
import { Lightbox, ShowMore, Tag, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ProjectItemData } from '../../projects/schema';
import { Board, HeadTile, away, tile } from './kit';

/** As many main projects as the kind's own variant shows before "Show more". */
const MAX = 5;
type Shot = { thumb: ReactNode; full: ReactNode };
type Entry = { project: ProjectItemData; index: number; cover: ReactNode; gallery: Shot[] };
type Span = 'big' | 'wide' | 'full' | undefined;

/**
 * The cells each tile takes on the four-column wall, own projects first, then client work: the first own project
 * 2x2 when there are three or more, then the last tiles (own ones first) widen until the last row is full, so no
 * tile stands alone in a row.
 */
export function mosaic(own: number, clients: number): Span[] {
  const big = own >= 3;
  const cells: number[] = Array.from({ length: own + clients }, (_, i) => (i === 0 && big ? 4 : 1));
  let gap = (4 - (cells.reduce((a, b) => a + b, 0) % 4)) % 4;
  const back = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => to - 1 - k);
  for (const i of [...back(big ? 1 : 0, own), ...back(own, own + clients)]) {
    if (!gap) break;
    cells[i] = 2;
    gap--;
  }
  // Only a single tile is left short: it takes the whole row.
  if (gap && cells.length === 1) cells[0] = 4;
  return cells.map((c, i) => (c === 4 ? (i === 0 && big ? 'big' : 'full') : c === 2 ? 'wide' : undefined));
}

export function ProjectBoard({
  ctx,
  entries: all,
  t,
  close,
  offline,
  inks
}: {
  ctx: { headingId: string; title: string };
  entries: Entry[];
  t: SectionStrings;
  close: string;
  offline: string;
  inks: number;
}) {
  const [more, setMore] = useState(false);
  // Only the picked category (CategoryFilter); each entry keeps its index for data-pf-item.
  const inPick = useShown();
  const entries = all.filter((e) => inPick(e.index));
  const main = entries.filter((e) => !e.project.client);
  const shown = more ? main : main.slice(0, MAX);
  const forClients = entries.filter((e) => e.project.client);
  const spans = mosaic(shown.length, forClients.length);
  return (
    <Board>
      <HeadTile ctx={ctx} count={entries.length || undefined} />
      <ul className="st-mosaic" role="list">
        {[...shown, ...forClients].map((e, i) => (
          <Work
            key={e.project.id}
            entry={e}
            ink={e.project.client ? 'ink' : tile(i, inks)}
            span={spans[i]}
            t={t}
            close={close}
            offline={offline}
          />
        ))}
      </ul>
      {main.length > MAX ? (
        <div className="st-after">
          <ShowMore open={more} onToggle={() => setMore(!more)} />
        </div>
      ) : null}
    </Board>
  );
}

/**
 * A work: its picture across the tile's top, edge to edge, then the label, the title (it opens the whole project in a
 * dialog) and the skills; a round arrow in the corner opens the project's link. A work with no picture is its title
 * set large on a striped tile.
 */
function Work({
  entry: { project, index, cover, gallery },
  ink,
  span,
  t,
  close,
  offline
}: {
  entry: Entry;
  ink: string;
  span: Span;
  t: SectionStrings;
  close: string;
  offline: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const label = `${project.id}-text`;
  const kicker = [project.client ? t.forClients : project.category, project.role].filter(Boolean).join(' · ');
  const name = plain(project.title);
  return (
    <li
      data-pf-item={index}
      className="st-tile st-proj"
      data-tile={ink}
      data-span={span}
      data-plain={cover ? undefined : ''}
      data-client={project.client ? '' : undefined}
    >
      {cover ? <div className="st-proj-cover">{cover}</div> : null}
      <div className="st-proj-text">
        {kicker ? (
          <p className="st-label" dir="auto">
            {kicker}
          </p>
        ) : null}
        <h3 className="st-proj-title">
          <button
            type="button"
            className="text-start"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            <bdi>{marks(project.title)}</bdi>
          </button>
        </h3>
        {project.description ? (
          <p className="st-clamp" dir="auto">
            {marks(project.description)}
          </p>
        ) : null}
        {project.skills.length ? (
          <ul className="st-tags">
            {project.skills.slice(0, 4).map((s, j) => (
              <li key={j}>
                <Tag>
                  <bdi>{s}</bdi>
                </Tag>
              </li>
            ))}
          </ul>
        ) : null}
        {!cover && !project.link ? <p className="st-offline">{offline}</p> : null}
      </div>
      {project.link ? (
        <a
          href={project.link}
          className="st-go"
          {...away(project.link)}
          aria-label={`${fill(t.openProject, { title: name })}${away(project.link).target ? t.newTab : ''}`}
        >
          <ArrowUpRightIcon aria-hidden className="st-flip-x size-5" />
        </a>
      ) : null}

      {/* Always in the page, so the description is in the server-rendered HTML; it opens as a modal. */}
      <dialog ref={dialog} className="st-dialog" aria-labelledby={label}>
        <button type="button" className="st-dialog-close" aria-label={close} onClick={() => dialog.current?.close()}>
          <XIcon aria-hidden className="size-5" />
        </button>
        <h3 id={label} className="st-proj-title">
          <bdi>{marks(project.title)}</bdi>
        </h3>
        {project.role ? (
          <p className="st-meta" dir="auto">
            {project.role}
          </p>
        ) : null}
        {project.description ? <p dir="auto">{marks(project.description)}</p> : null}
        {gallery.length ? <Gallery title={name} shots={gallery} t={t} /> : null}
        {project.skills.length ? (
          <ul className="st-tags">
            {project.skills.map((s, j) => (
              <li key={j}>
                <Tag>
                  <bdi>{s}</bdi>
                </Tag>
              </li>
            ))}
          </ul>
        ) : null}
        {project.link ? (
          <a
            href={project.link}
            {...away(project.link)}
            className="pf-btn st-cta"
            aria-label={`${fill(t.openProject, { title: name })}${away(project.link).target ? t.newTab : ''}`}
          >
            {t.openSite}
            <ArrowUpRightIcon aria-hidden className="st-flip-x size-5" />
          </a>
        ) : null}
      </dialog>
    </li>
  );
}

/** Small pictures; a click opens one large in the shared lightbox. */
function Gallery({ title, shots, t }: { title: string; shots: Shot[]; t: SectionStrings }) {
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  return (
    <div>
      <ul className="st-shots">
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
