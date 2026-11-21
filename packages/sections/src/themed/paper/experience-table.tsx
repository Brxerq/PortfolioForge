'use client';
import { useState } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceItemData } from '../../experience/schema';
import { marks } from '../../hero/rich';
import { Dates, Filed } from './kit';

/** As in Classic: the first three main jobs, the rest behind "Show more", side work under "Part-time". */
const MAX = 3;
type Entry = { item: ExperienceItemData; index: number };

/**
 * A ruled list of jobs: the span and the company in small caps on the start side, the roles beside them behind a
 * thin rule, each with its highlights as a dashed list and its tags as one "Filed under" line.
 */
export function CvTable({
  id,
  entries,
  t,
  language,
  filed
}: {
  id: string;
  entries: Entry[];
  t: SectionStrings;
  language: string;
  filed: string;
}) {
  const [open, setOpen] = useState(false);
  const main = entries.filter((e) => !e.item.side);
  const side = entries.filter((e) => e.item.side);
  const rows = (group: Entry[]) => (
    <ol className="pp-jobs">
      {group.map(({ item, index }) => {
        // Positions run newest first: the job spans the oldest start to the newest end.
        const first = item.positions.at(-1);
        const last = item.positions[0];
        // A place every role shares is said once, under the company.
        const where = item.positions.every((p) => p.where && p.where === last?.where) ? last?.where : undefined;
        const many = item.positions.length > 1;
        return (
          <li key={item.id} id={`${id}-${item.id}`} data-pf-item={index} className="pp-job">
            <div className="pp-job-side">
              <p className="pp-when">
                <span className="sr-only">{t.employmentPeriod}: </span>
                <Dates start={first?.start} end={last?.end} present={t.present} language={language} />
              </p>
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
              {where ? (
                <p className="pp-label">
                  <bdi>{where}</bdi>
                </p>
              ) : null}
            </div>
            <div className="pp-roles">
              {item.positions.map((position, i) => (
                <div key={i} className="pp-run">
                  <h4 className="pp-role">
                    <bdi>{marks(position.title)}</bdi>
                  </h4>
                  {many || (position.where && !where) ? (
                    <p className="pp-label">
                      {position.where && !where ? (
                        <>
                          <bdi>{position.where}</bdi>
                          {many ? ' · ' : null}
                        </>
                      ) : null}
                      {many ? (
                        <Dates start={position.start} end={position.end} present={t.present} language={language} />
                      ) : null}
                    </p>
                  ) : null}
                  {position.description ? <p dir="auto">{marks(position.description)}</p> : null}
                  {position.highlights.length ? (
                    <ul className="pp-list">
                      {position.highlights.map((h, j) => (
                        // The item takes the page's direction (marker at its start); the text keeps its own.
                        <li key={j}>
                          <bdi>{marks(h)}</bdi>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <Filed items={position.skills} label={filed} />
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
          <h3 className="pp-kicker pp-side-label">{t.partTime}</h3>
          {rows(side)}
        </>
      ) : null}
    </>
  );
}
