'use client';
import { useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Lightbox, ShowMore, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import { plain } from '@portfolioforge/schema/marks';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ProjectItemData } from '../../projects/schema';
import { RunIn } from './kit';

/** As in Classic: the first five main projects, the rest behind "Show more", client sites apart. */
const MAX = 5;
type Shot = { thumb: ReactNode; full: ReactNode };
type Entry = { project: ProjectItemData; index: number; cover: ReactNode; gallery: Shot[] };

export function Feature({ id, entries: all, t }: { id: string; entries: Entry[]; t: SectionStrings }) {
  const [more, setMore] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  // Only the picked category (CategoryFilter); each entry keeps its index for data-pf-item.
  const inPick = useShown();
  const entries = all.filter((e) => inPick(e.index));
  const main = entries.filter((e) => !e.project.client);
  const forClients = entries.filter((e) => e.project.client);
  const visible = more ? main : main.slice(0, MAX);
  const shown = [...visible, ...forClients];
  const lead = shown.find((e) => e.project.id === active) ?? shown[0];
  const article = `${id}-feature`;

  const pick = (row: string) => {
    // The picked row leaves the list as it becomes the lead: move focus to its headline, or it drops to the page.
    flushSync(() => setActive(row));
    document.getElementById(`${row}-text`)?.focus({ preventScroll: true });
    const el = document.getElementById(article);
    // The article sits above the list: bring its top back into view.
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  };
  // The contents list the other projects: the lead is the article above.
  const others = (group: Entry[]) => group.filter((e) => e !== lead);
  const list = (group: Entry[]) => (
    <ol className="pp-contents">
      {others(group).map(({ project, index }) => (
        <li key={project.id} data-pf-item={index}>
          <button type="button" aria-controls={article} onClick={() => pick(project.id)}>
            <bdi className="pp-contents-title">{marks(project.title)}</bdi>
          </button>
          {project.role ? (
            <p className="pp-label">
              <bdi>{project.role}</bdi>
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );

  if (!lead) return null;
  return (
    <>
      <Article key={lead.project.id} id={article} entry={lead} t={t} />
      <div className="pp-contents-block">
        {others(visible).length ? list(visible) : null}
        {main.length > MAX ? (
          <ShowMore
            open={more}
            onToggle={() => {
              if (more && main.slice(MAX).some((e) => e.project.id === active)) setActive(null);
              setMore(!more);
            }}
          />
        ) : null}
        {others(forClients).length ? (
          <>
            <h3 className="pp-kicker pp-group">{t.forClients}</h3>
            {list(forClients)}
          </>
        ) : null}
      </div>
    </>
  );
}

function Article({ id, entry, t }: { id: string; entry: Entry; t: SectionStrings }) {
  const { project, index, cover, gallery } = entry;
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  return (
    <article id={id} data-pf-item={index} className="pp-feature" aria-labelledby={`${project.id}-text`}>
      <h3 id={`${project.id}-text`} className="pp-headline" tabIndex={-1}>
        <bdi>{marks(project.title)}</bdi>
      </h3>
      {project.role ? (
        <p className="pp-label">
          <bdi>{project.role}</bdi>
        </p>
      ) : null}
      {cover ? <figure className="pp-plate pp-feature-cover">{cover}</figure> : null}
      {project.description ? (
        <p dir="auto" className="pp-lede">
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
                  <figcaption className="pp-label">
                    <bdi dir="ltr">{i + 1}</bdi>
                  </figcaption>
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
          <span className="sr-only">{t.newTab}</span>
          <span className="pp-arrow" aria-hidden>
            →
          </span>
        </a>
      ) : null}
    </article>
  );
}
