'use client';
import { useState, type ReactNode } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceItemData } from '../../experience/schema';
import { formatDuration } from '../../experience/view';
import { Tags } from './parts';

/** As Classic: the first 3 main roles, the rest behind "Show more", side work apart under "Part-time". */
const MAX = 3;
type Entry = { item: ExperienceItemData; index: number; logo: ReactNode };

export function ForgeRail({ id, entries, t }: { id: string; entries: Entry[]; t: SectionStrings }) {
  const [open, setOpen] = useState(false);
  const main = entries.filter((e) => !e.item.side);
  const side = entries.filter((e) => e.item.side);
  const rail = (group: Entry[]) => (
    <ol className="forge-rail forge-col">
      {group.map(({ item, index, logo }) => (
        <li key={item.id} id={`${id}-${item.id}`} data-pf-item={index} className="forge-job">
          <span className="forge-node" data-current={item.current || undefined}>
            {logo}
          </span>
          <div className="forge-plinth forge-slab">
            <h3 className="forge-company">
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  <bdi>{item.company}</bdi>
                  <span className="sr-only">{t.newTab}</span>
                </a>
              ) : (
                <bdi>{item.company}</bdi>
              )}
              {item.current ? <span className="sr-only"> ({t.current})</span> : null}
            </h3>
            {item.positions.map((p, i) => {
              const duration = formatDuration(p.start, p.end, undefined, t);
              return (
                <div key={i} className="forge-position">
                  <h4>{p.title}</h4>
                  <p className="forge-label">
                    <span className="sr-only">{t.employmentPeriod}: </span>
                    <bdi>{p.start}</bdi> – <bdi>{p.end ?? t.present}</bdi>
                    {/* A job still going counts up to today, so the built page can be a month behind. */}
                    {duration ? <span suppressHydrationWarning> · {duration}</span> : null}
                    {p.where ? (
                      <>
                        {' '}
                        · <bdi>{p.where}</bdi>
                      </>
                    ) : null}
                  </p>
                  {p.description ? <p dir="auto">{p.description}</p> : null}
                  {p.highlights.length ? (
                    <ul className="forge-highlights">
                      {p.highlights.map((h) => (
                        <li key={h} dir="auto">
                          {h}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <Tags items={p.skills} />
                </div>
              );
            })}
          </div>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      {rail(open ? main : main.slice(0, MAX))}
      {main.length > MAX ? <ShowMore open={open} onToggle={() => setOpen(!open)} /> : null}
      {side.length ? (
        <>
          <h3 className="forge-label forge-sub">{t.partTime}</h3>
          {rail(side)}
        </>
      ) : null}
    </>
  );
}
