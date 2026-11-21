'use client';
import { useState, type ReactNode } from 'react';
import { Lightbox, ShowMore, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import { plain } from '@portfolioforge/schema/marks';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ProjectItemData } from '../../projects/schema';
import { dropCap, RunIn } from './kit';

/** As in Classic: the first five main projects, the rest behind "Show more", client sites apart. */
const MAX = 5;
type Shot = { thumb: ReactNode; full: ReactNode };
type Entry = { project: ProjectItemData; index: number; cover: ReactNode; gallery: Shot[] };
type Size = 'lead' | 'side' | 'row' | 'client';

/**
 * A front page: the first project the lead story, the next two in a ruled side column, the rest in rows of three;
 * client sites in their own shaded box. Every story keeps its description, tags and link.
 */
export function Feature({ entries: all, t, offline }: { entries: Entry[]; t: SectionStrings; offline: string }) {
  const [more, setMore] = useState(false);
  // Only the picked category (CategoryFilter); each entry keeps its index for data-pf-item.
  const inPick = useShown();
  const entries = all.filter((e) => inPick(e.index));
  const main = entries.filter((e) => !e.project.client);
  const forClients = entries.filter((e) => e.project.client);
  const [lead, ...rest] = more ? main : main.slice(0, MAX);
  const story = (size: Size) => (entry: Entry) => (
    <Story key={entry.project.id} entry={entry} size={size} t={t} offline={offline} />
  );
  return (
    <>
      {lead ? (
        <div className="pp-front">
          {story('lead')(lead)}
          {rest.length ? <div className="pp-front-side">{rest.slice(0, 2).map(story('side'))}</div> : null}
          {rest.length > 2 ? <div className="pp-front-row">{rest.slice(2).map(story('row'))}</div> : null}
        </div>
      ) : null}
      {main.length > MAX ? <ShowMore open={more} onToggle={() => setMore(!more)} /> : null}
      {forClients.length ? (
        <div className="pp-commissions">
          <h3 className="pp-commissions-head">{t.forClients}</h3>
          {forClients.map(story('client'))}
        </div>
      ) : null}
    </>
  );
}

function Story({ entry, size, t, offline }: { entry: Entry; size: Size; t: SectionStrings; offline: string }) {
  const { project, index, cover, gallery } = entry;
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  const kicker = [project.category, project.role].filter(Boolean).join(' · ');
  return (
    <article
      data-pf-item={index}
      data-size={size}
      // No cover: a ruled notice, not an empty picture. The client box is shaded already.
      data-notice={!cover && size !== 'client' ? '' : undefined}
      className="pp-story"
    >
      {cover ? <figure className="pp-plate pp-story-cover">{cover}</figure> : null}
      {kicker ? (
        <p className="pp-label pp-story-kicker">
          <bdi>{kicker}</bdi>
        </p>
      ) : null}
      <h3 className="pp-story-title">
        <bdi>{marks(project.title)}</bdi>
      </h3>
      {project.description ? (
        <p dir="auto" className={size === 'lead' ? dropCap(project.description, 0) : undefined}>
          {marks(project.description)}
        </p>
      ) : null}
      <RunIn items={project.skills} />
      {gallery.length ? (
        <div>
          <ul className="pp-plates">
            {gallery.map((shot, i) => (
              <li key={i}>
                <figure className="pp-plate">
                  <button
                    type="button"
                    aria-label={fill(t.openShot, { n: i + 1, count: gallery.length, title: plain(project.title) })}
                    aria-haspopup="dialog"
                    onClick={(event) => setOpen({ index: i, from: event.currentTarget })}
                  >
                    {shot.thumb}
                  </button>
                </figure>
              </li>
            ))}
          </ul>
          <Lightbox
            label={fill(t.picturesOf, { title: plain(project.title) })}
            shots={gallery}
            open={open}
            onClose={() => setOpen(null)}
          />
        </div>
      ) : null}
      {project.link ? (
        <a className="pf-btn" href={project.link} target="_blank" rel="noopener noreferrer">
          {t.openSite}
          <span className="sr-only">
            : {plain(project.title)}. {t.newTab}
          </span>
          <span className="pp-arrow" aria-hidden>
            →
          </span>
        </a>
      ) : (
        <p className="pp-offline">{offline}</p>
      )}
    </article>
  );
}
