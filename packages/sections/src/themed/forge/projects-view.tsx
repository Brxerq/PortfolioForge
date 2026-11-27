'use client';
import { useState, type ReactNode } from 'react';
import { ArrowUpRightIcon } from 'lucide-react';
import { plain } from '@portfolioforge/schema/marks';
import { Lightbox, ShowMore, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ProjectItemData } from '../../projects/schema';
import { Tags } from './parts';

/** As Classic: the first 5 main projects, the rest behind "Show more"; the client sites after them. */
const MAX = 5;
type Shot = { thumb: ReactNode; full: ReactNode };
type Entry = { project: ProjectItemData; index: number; cover: ReactNode; gallery: Shot[] };

/** The work as cards in two columns, each with bracket corners: its picture, then its name with the link beside it. */
export function ForgeWork({ entries: all, t, fold }: { entries: Entry[]; t: SectionStrings; fold: boolean }) {
  const [more, setMore] = useState(false);
  // Only the picked category (CategoryFilter); each entry keeps its index for data-pf-item.
  const inPick = useShown();
  const entries = all.filter((e) => inPick(e.index));
  const main = entries.filter((e) => !e.project.client);
  const clients = entries.filter((e) => e.project.client);
  const list = (group: Entry[]) => (
    <ul className="forge-work">
      {/* The cards with a picture first, so a text-only card never leaves a hole beside a tall one. */}
      {[...group]
        .sort((a, b) => Number(!a.cover) - Number(!b.cover))
        .map(({ project, index, cover, gallery }) => (
          <li key={project.id} data-pf-item={index} className="forge-proj">
            {/* No picture: the project is a text row, not an empty frame. */}
            {cover ? <div className="forge-proj-cover">{cover}</div> : null}
            <div className="forge-proj-text">
              <div className="forge-proj-head">
                <h3 dir="auto">{marks(project.title)}</h3>
                {project.link ? (
                  <a
                    className="forge-ghost"
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={fill(t.openProject, { title: plain(project.title) })}
                  >
                    {t.openSite} <ArrowUpRightIcon aria-hidden className="inline size-4 rtl:-scale-x-100" />
                  </a>
                ) : null}
              </div>
              {project.role ? <p className="forge-label">{project.role}</p> : null}
              {project.description ? (
                <p className="forge-body" dir="auto">
                  {marks(project.description)}
                </p>
              ) : null}
              {gallery.length ? <Gallery title={plain(project.title)} shots={gallery} t={t} /> : null}
              <Tags items={project.skills} />
            </div>
          </li>
        ))}
    </ul>
  );
  return (
    <>
      {list(more || !fold ? main : main.slice(0, MAX))}
      {fold && main.length > MAX ? (
        <ShowMore className="forge-showmore" open={more} onToggle={() => setMore(!more)} />
      ) : null}
      {clients.length ? (
        <>
          <h3 className="forge-label forge-clients-head">{t.forClients}</h3>
          {list(clients)}
        </>
      ) : null}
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
