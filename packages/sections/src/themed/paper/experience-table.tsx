'use client';
import { Fragment, useState, type ReactNode } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceItemData } from '../../experience/schema';
import { Dates, RunIn } from './kit';

/** As in Classic: the first three main jobs, the rest behind "Show more", side work under "Part-time". */
const MAX = 3;
type Entry = { item: ExperienceItemData; index: number; logo: ReactNode };

export function CvTable({ id, entries, t }: { id: string; entries: Entry[]; t: SectionStrings }) {
  const [open, setOpen] = useState(false);
  const main = entries.filter((e) => !e.item.side);
  const side = entries.filter((e) => e.item.side);
  const rows = (group: Entry[]) => (
    <div className="pp-cv">
      {group.map(({ item, index, logo }) => (
        <div key={item.id} id={`${id}-${item.id}`} data-pf-item={index} className="pp-cv-company">
          <div className="pp-cv-mark">{logo ? <span className="pp-logo">{logo}</span> : null}</div>
          <h3 className="pp-caps pp-company">
            {item.href ? (
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="pp-plain">
                <bdi>{item.company}</bdi>
              </a>
            ) : (
              <bdi>{item.company}</bdi>
            )}
          </h3>
          {item.positions.map((position, i) => (
            <Fragment key={i}>
              <p className="pp-cv-dates">
                <span className="sr-only">{t.employmentPeriod}: </span>
                <Dates start={position.start} end={position.end} present={t.present} />
              </p>
              <div className="pp-position">
                <h4 className="pp-role">
                  <bdi>{position.title}</bdi>
                </h4>
                {position.where ? (
                  <p className="pp-note">
                    <bdi>{position.where}</bdi>
                  </p>
                ) : null}
                {position.description ? <p dir="auto">{position.description}</p> : null}
                {position.highlights.length ? (
                  <ul className="pp-list">
                    {position.highlights.map((h) => (
                      <li key={h} dir="auto">
                        {h}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <RunIn items={position.skills} />
              </div>
            </Fragment>
          ))}
        </div>
      ))}
    </div>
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
