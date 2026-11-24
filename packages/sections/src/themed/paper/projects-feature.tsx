'use client';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Lightbox, useShown, type LightboxOpen } from '@portfolioforge/themes/classic';
import { plain } from '@portfolioforge/schema/marks';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ProjectItemData } from '../../projects/schema';
import { away, dropCap, host, RunIn } from './kit';

/** The lead story and two rows of three show first; the rest wait behind "Show all". */
export const SHOWN = 7;
type Shot = { thumb: ReactNode; full: ReactNode };
type Entry = { project: ProjectItemData; index: number; cover: ReactNode; gallery: Shot[] };
type Words = { offline: string; showAllSites: string; showFewerSites: string };

/**
 * The stories shown before "Show all": own projects first, then client work, at most `SHOWN`. Client work stays in
 * view and the own projects after the first few fold, as the kind's own variant folds them.
 */
const folded = (entries: Entry[]) => {
  const own = entries.filter((e) => !e.project.client);
  const clients = entries.filter((e) => e.project.client);
  return [...own.slice(0, Math.max(1, SHOWN - clients.length)), ...clients].slice(0, SHOWN);
};

/**
 * A front page: own projects first, then client sites. The first is the lead story (the plate beside the words),
 * the rest ruled stories in rows of three. On the home page the stories after the seventh fold behind a button.
 */
export function Feature({
  id,
  entries: all,
  t,
  words,
  fold
}: {
  id: string;
  entries: Entry[];
  t: SectionStrings;
  words: Words;
  /** False on the section's own page: every story shows. */
  fold: boolean;
}) {
  const [open, setOpen] = useState(false);
  // Only the picked category (CategoryFilter); each entry keeps its index for data-pf-item.
  const inPick = useShown();
  const entries = all.filter((e) => inPick(e.index));
  const ordered = [...entries.filter((e) => !e.project.client), ...entries.filter((e) => e.project.client)];
  const folds = fold && ordered.length > SHOWN;
  const [lead, ...rest] = folds && !open ? folded(ordered) : ordered;
  const list = `${id}-list`;
  return (
    <>
      {lead ? <Story entry={lead} lead t={t} words={words} /> : null}
      {rest.length ? (
        <ul id={list} className="pp-ruled pp-stories" data-cols="3">
          {rest.map((entry, i) => (
            <Story key={entry.project.id} entry={entry} t={t} words={words} i={i} />
          ))}
        </ul>
      ) : null}
      {folds ? (
        <div className="pp-fold">
          <button
            type="button"
            className="pf-btn"
            aria-expanded={open}
            aria-controls={list}
            onClick={() => setOpen(!open)}
          >
            {open ? words.showFewerSites : fill(words.showAllSites, { count: ordered.length })}
          </button>
        </div>
      ) : null}
    </>
  );
}

/**
 * A story: the plate (a greyscale screenshot), a label (client work, the role), the title, the description and a
 * link out named by the host. The lead is an article with the plate beside the words; the others are list items.
 */
function Story({
  entry,
  lead,
  t,
  words,
  i
}: {
  entry: Entry;
  lead?: boolean;
  t: SectionStrings;
  words: Words;
  i?: number;
}) {
  const { project, index, cover, gallery } = entry;
  const [open, setOpen] = useState<LightboxOpen | null>(null);
  const kicker = [project.client ? t.forClients : project.category, project.role].filter(Boolean).join(' · ');
  const name = plain(project.title);
  const Tag = lead ? 'article' : 'li';
  const body = (
    <>
      {kicker ? (
        <p className="pp-label" dir="auto">
          {kicker}
        </p>
      ) : null}
      <h3 className={lead ? 'pp-lead-title' : 'pp-title'}>
        <bdi>{marks(project.title)}</bdi>
      </h3>
      {project.description ? (
        <p dir="auto" className={lead ? `pp-lead-text ${dropCap(project.description, 0) ?? ''}`.trim() : undefined}>
          {marks(project.description)}
        </p>
      ) : null}
      <RunIn items={project.skills} />
      {gallery.length ? (
        <div>
          <ul className="pp-plates">
            {gallery.map((shot, j) => (
              <li key={j}>
                <figure className="pp-plate">
                  <button
                    type="button"
                    aria-label={fill(t.openShot, { n: j + 1, count: gallery.length, title: name })}
                    aria-haspopup="dialog"
                    onClick={(event) => setOpen({ index: j, from: event.currentTarget })}
                  >
                    {shot.thumb}
                  </button>
                </figure>
              </li>
            ))}
          </ul>
          <Lightbox
            label={fill(t.picturesOf, { title: name })}
            shots={gallery}
            open={open}
            onClose={() => setOpen(null)}
          />
        </div>
      ) : null}
    </>
  );
  const more = project.link ? (
    <a className="pp-more" href={project.link} {...away(project.link)}>
      <span className="sr-only">
        {t.openSite}: {name}.{' '}
      </span>
      <bdi dir="ltr">{host(project.link)}</bdi>
      {away(project.link).target ? <span className="sr-only">{t.newTab}</span> : null}
      <span className="pp-arrow" aria-hidden>
        →
      </span>
    </a>
  ) : (
    <p className="pp-offline">{words.offline}</p>
  );
  return (
    <Tag
      data-pf-item={index}
      className={lead ? 'pp-story pp-lead pp-story-lead' : 'pp-story'}
      data-shot={cover ? '' : undefined}
      style={i === undefined ? undefined : ({ '--pp-i': i % 3 } as CSSProperties)}
    >
      {cover ? <figure className="pp-plate pp-shot">{cover}</figure> : null}
      {lead ? (
        <div className="pp-story-words">
          {body}
          {more}
        </div>
      ) : (
        <>
          {body}
          {more}
        </>
      )}
    </Tag>
  );
}
