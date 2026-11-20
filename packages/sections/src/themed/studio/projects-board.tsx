'use client';
import { useRef, useState, type ReactNode } from 'react';
import { ArrowUpRightIcon, XIcon } from 'lucide-react';
import { Lightbox, ShowMore, Tag, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ProjectItemData } from '../../projects/schema';
import { Board, HeadTile } from './kit';

/** As many main projects as the kind's own variant shows before "Show more". */
const MAX = 5;
type Shot = { thumb: ReactNode; full: ReactNode };
type Entry = { project: ProjectItemData; index: number; cover: ReactNode; gallery: Shot[] };

export function ProjectBoard({
  ctx,
  entries: all,
  t,
  close
}: {
  ctx: { headingId: string; title: string };
  entries: Entry[];
  t: SectionStrings;
  close: string;
}) {
  const [more, setMore] = useState(false);
  // Only the picked category (CategoryFilter); each entry keeps its index for data-pf-item.
  const inPick = useShown();
  const entries = all.filter((e) => inPick(e.index));
  const main = entries.filter((e) => !e.project.client);
  const forClients = entries.filter((e) => e.project.client);
  const works = (group: Entry[]) => (
    <ul className="st-works" role="list">
      {group.map((e) => (
        <Work key={e.project.id} entry={e} t={t} close={close} />
      ))}
    </ul>
  );
  return (
    <Board>
      <HeadTile ctx={ctx} />
      {works(more ? main : main.slice(0, MAX))}
      {main.length > MAX ? (
        <div className="st-after">
          <ShowMore open={more} onToggle={() => setMore(!more)} />
        </div>
      ) : null}
      {forClients.length ? (
        <div className="st-after">
          <h3 className="st-sub">{t.forClients}</h3>
          {works(forClients)}
        </div>
      ) : null}
    </Board>
  );
}

/** A work: its picture large, then the title, role and skills; the title opens the whole project in a dialog. */
function Work({
  entry: { project, index, cover, gallery },
  t,
  close
}: {
  entry: Entry;
  t: SectionStrings;
  close: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const label = `${project.id}-text`;
  return (
    <li data-pf-item={index} className="st-work">
      {cover ? <div className="st-cover">{cover}</div> : null}
      <h3 className="st-row-title">
        <button
          type="button"
          className="st-cover-link text-start"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <bdi>{marks(project.title)}</bdi>
        </button>
      </h3>
      {project.role ? (
        <p className="st-meta" dir="auto">
          {project.role}
        </p>
      ) : null}
      {project.description ? (
        <p className="st-clamp" dir="auto">
          {marks(project.description)}
        </p>
      ) : null}
      {project.skills.length ? (
        <ul className="st-tags">
          {project.skills.slice(0, 4).map((s) => (
            <li key={s}>
              <Tag>
                <bdi>{s}</bdi>
              </Tag>
            </li>
          ))}
        </ul>
      ) : null}

      {/* Always in the page, so the description is in the server-rendered HTML; it opens as a modal. */}
      <dialog ref={dialog} className="st-dialog" aria-labelledby={label}>
        <button type="button" className="st-dialog-close" aria-label={close} onClick={() => dialog.current?.close()}>
          <XIcon aria-hidden className="size-5" />
        </button>
        <h3 id={label} className="st-row-title">
          <bdi>{marks(project.title)}</bdi>
        </h3>
        {project.role ? (
          <p className="st-meta" dir="auto">
            {project.role}
          </p>
        ) : null}
        {project.description ? <p dir="auto">{marks(project.description)}</p> : null}
        {gallery.length ? <Gallery title={plain(project.title)} shots={gallery} t={t} /> : null}
        {project.skills.length ? (
          <ul className="st-tags">
            {project.skills.map((s) => (
              <li key={s}>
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
            target="_blank"
            rel="noopener noreferrer"
            className="pf-btn st-cta"
            aria-label={`${fill(t.openProject, { title: plain(project.title) })}${t.newTab}`}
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
