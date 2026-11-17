'use client';
import { useState } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceItemData } from '../../experience/schema';
import { marks } from '../../hero/rich';
import { Dates, RunIn, Years } from './kit';

/** As in Classic: the first three main jobs, the rest behind "Show more", side work under "Part-time". */
const MAX = 3;
type Entry = { item: ExperienceItemData; index: number };

/**
 * A book's chapter list: each company a chapter, its years in the margin in old-style figures, the company in small
 * caps, and each role run in under it as an italic line with its own dates.
 */
export function CvTable({ id, entries, t }: { id: string; entries: Entry[]; t: SectionStrings }) {
  const [open, setOpen] = useState(false);
  const main = entries.filter((e) => !e.item.side);
  const side = entries.filter((e) => e.item.side);
  const rows = (group: Entry[]) => (
    <ol className="pp-chapters">
      {group.map(({ item, index }) => {
        // Positions run newest first: the chapter spans the oldest start to the newest end.
        const first = item.positions.at(-1);
        const last = item.positions[0];
        return (
          <li key={item.id} id={`${id}-${item.id}`} data-pf-item={index} className="pp-chapter">
            <p className="pp-chapter-margin">
              <span className="sr-only">{t.employmentPeriod}: </span>
              <Years start={first?.start} end={last?.end} present={t.present} />
            </p>
            <div className="pp-chapter-text">
              <h3 className="pp-smallcaps">
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="pp-plain">
                    <bdi>{marks(item.company)}</bdi>
                    <span className="sr-only">{t.newTab}</span>
                  </a>
                ) : (
                  <bdi>{marks(item.company)}</bdi>
                )}
              </h3>
              {item.positions.map((position, i) => (
                <div key={i} className="pp-run">
                  <h4 className="pp-runline">
                    <bdi className="pp-role">{marks(position.title)}</bdi>
                    <span className="pp-label">
                      {position.where ? (
                        <>
                          <bdi>{position.where}</bdi>
                          {' · '}
                        </>
                      ) : null}
                      <Dates start={position.start} end={position.end} present={t.present} />
                    </span>
                  </h4>
                  {position.description ? <p dir="auto">{marks(position.description)}</p> : null}
                  {position.highlights.length ? (
                    <ul className="pp-list">
                      {position.highlights.map((h) => (
                        // The item takes the page's direction (marker at its start); the text keeps its own.
                        <li key={h}>
                          <bdi>{marks(h)}</bdi>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <RunIn items={position.skills} />
                </div>
              ))}
            </div>
          </li>
        );
      })}
    </ol>
  );
  return (
    <>
      {rows(open ? main : main.slice(0, MAX))}
      {main.length > MAX ? <ShowMore open={open} onToggle={() => setOpen(!open)} /> : null}
      {side.length ? (
        <>
          <h3 className="pp-kicker pp-group">{t.partTime}</h3>
          {rows(side)}
        </>
      ) : null}
    </>
  );
}
