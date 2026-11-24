'use client';
import { useState } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceItemData } from '../../experience/schema';
import { marks } from '../../hero/rich';
import { away, Dates, RunIn } from './kit';

/** As in Classic: the first three main jobs, the rest behind "Show more", side work under "Part-time". */
const MAX = 3;

type Entry = { item: ExperienceItemData; index: number };

/** The company, linked when it has a page: no underline at rest, one grows in on hover. */
function Company({ item, t }: { item: ExperienceItemData; t: SectionStrings }) {
  return item.href ? (
    <a href={item.href} className="pp-grow" {...away(item.href)}>
      <bdi>{marks(item.company)}</bdi>
      {away(item.href).target ? <span className="sr-only">{t.newTab}</span> : null}
    </a>
  ) : (
    <bdi>{marks(item.company)}</bdi>
  );
}

/** The job's span (oldest start to newest end), and the place every role shares, said once. */
function span(item: ExperienceItemData) {
  // Positions run newest first.
  const first = item.positions.at(-1);
  const last = item.positions[0];
  const where = item.positions.every((p) => p.where && p.where === last?.where) ? last?.where : undefined;
  return { start: first?.start, end: last?.end, where };
}

/** The other roles at the company: each on a dotted row, its dates on the end side. */
function Roles({ item, t, language }: { item: ExperienceItemData; t: SectionStrings; language: string }) {
  const more = item.positions.slice(1);
  if (!more.length) return null;
  return (
    <ul className="pp-ledger pp-products">
      {more.map((position, i) => (
        <li key={i}>
          <p>
            <bdi>{marks(position.title)}</bdi>
            {position.where ? (
              <span className="pp-label">
                <bdi>{position.where}</bdi>
              </span>
            ) : null}
          </p>
          <Dates start={position.start} end={position.end} present={t.present} language={language} />
        </li>
      ))}
    </ul>
  );
}

/** The newest main job as the lead story: dates, company, role, place and summary on 1/3, its results on 2/3. */
function Lead({
  entry: { item, index },
  id,
  t,
  language
}: {
  entry: Entry;
  id: string;
  t: SectionStrings;
  language: string;
}) {
  const { start, end, where } = span(item);
  const role = item.positions[0];
  return (
    <article id={`${id}-${item.id}`} data-pf-item={index} className="pp-lead pp-job-lead">
      <div className="pp-job-lead-side">
        {start || end ? (
          <p className="pp-label">
            <span className="sr-only">{t.employmentPeriod}: </span>
            <Dates start={start} end={end} present={t.present} language={language} />
          </p>
        ) : null}
        <h3 className="pp-lead-title">
          <Company item={item} t={t} />
        </h3>
        {role ? (
          <p className="pp-second">
            <bdi>{marks(role.title)}</bdi>
          </p>
        ) : null}
        {where || role?.where ? (
          <p className="pp-label">
            <bdi>{where ?? role?.where}</bdi>
          </p>
        ) : null}
        {role?.description ? (
          <p dir="auto" className="pp-lead-text">
            {marks(role.description)}
          </p>
        ) : null}
        <RunIn items={role?.skills ?? []} />
        <Roles item={item} t={t} language={language} />
      </div>
      {role?.highlights.length ? (
        <ul className="pp-results">
          {role.highlights.map((h, j) => (
            <li key={j} dir="auto">
              {marks(h)}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

/** The other jobs as ruled rows of three columns: dates and place (12rem), company and role, the summary. */
function Rows({ entries, id, t, language }: { entries: Entry[]; id: string; t: SectionStrings; language: string }) {
  return (
    <ol className="pp-jobs">
      {entries.map(({ item, index }) => {
        const { start, end, where } = span(item);
        const role = item.positions[0];
        return (
          <li key={item.id} id={`${id}-${item.id}`} data-pf-item={index} className="pp-job">
            <div>
              {start || end ? (
                <p className="pp-label">
                  <span className="sr-only">{t.employmentPeriod}: </span>
                  <Dates start={start} end={end} present={t.present} language={language} />
                </p>
              ) : null}
              {where || role?.where ? (
                <p className="pp-label">
                  <bdi>{where ?? role?.where}</bdi>
                </p>
              ) : null}
            </div>
            <div>
              <h3 className="pp-title">
                <Company item={item} t={t} />
              </h3>
              {role ? (
                <p className="pp-second">
                  <bdi>{marks(role.title)}</bdi>
                </p>
              ) : null}
            </div>
            <div className="pp-job-main">
              {role?.description ? <p dir="auto">{marks(role.description)}</p> : null}
              {role?.highlights.length ? (
                <ul className="pp-list">
                  {role.highlights.map((h, j) => (
                    // The item takes the page's direction (marker at its start); the text keeps its own.
                    <li key={j}>
                      <bdi>{marks(h)}</bdi>
                    </li>
                  ))}
                </ul>
              ) : null}
              <RunIn items={role?.skills ?? []} />
              <Roles item={item} t={t} language={language} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The CV: the newest main job as the lead story, closed by a double rule; the other jobs as ruled rows; side work
 * under its own list head. After the third main job the rest wait behind "Show more", as in Classic. Logos are left out.
 */
export function CvTable({
  id,
  entries,
  t,
  language
}: {
  id: string;
  entries: Entry[];
  t: SectionStrings;
  language: string;
}) {
  const [open, setOpen] = useState(false);
  const main = entries.filter((e) => !e.item.side);
  const [lead, ...rest] = open ? main : main.slice(0, MAX);
  const side = entries.filter((e) => e.item.side);
  return (
    <>
      {lead ? <Lead entry={lead} id={id} t={t} language={language} /> : null}
      {rest.length ? <Rows entries={rest} id={id} t={t} language={language} /> : null}
      {main.length > MAX ? <ShowMore open={open} onToggle={() => setOpen(!open)} /> : null}
      {side.length ? (
        <>
          <h3 className="pp-listhead pp-side-head">{t.partTime}</h3>
          <Rows entries={side} id={id} t={t} language={language} />
        </>
      ) : null}
    </>
  );
}
