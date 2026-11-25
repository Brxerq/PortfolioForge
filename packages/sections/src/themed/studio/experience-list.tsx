'use client';
import { useState } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { ExperienceItemData } from '../../experience/schema';
import { Board, HeadTile, away, countOf, type Units } from './kit';

/** As many main jobs as the kind's own variant shows before "Show more". */
const MAX = 3;
type Entry = { item: ExperienceItemData; index: number; dates: (string | null)[][] };

/**
 * The jobs as a ledger on the paper, one row a job parted by rules: the dates and the place, the company large with
 * the role, then what the role was. Later roles, highlights and skills are plain lines under it. Side work follows the
 * main jobs.
 */
export function Jobs({
  ctx,
  entries,
  t,
  units
}: {
  ctx: { headingId: string; title: string; number?: number };
  entries: Entry[];
  t: SectionStrings;
  /** The count pill's words ("7 roles"). */
  units: Units;
}) {
  const [open, setOpen] = useState(false);
  const id = ctx.headingId.replace(/-title$/, '');
  const main = entries.filter((e) => !e.item.side);
  const shown = [...(open ? main : main.slice(0, MAX)), ...entries.filter((e) => e.item.side)];
  return (
    <Board>
      <HeadTile ctx={ctx} count={countOf(entries.length, units)} />
      {shown.length ? (
        <ol className="st-ledger" role="list">
          {shown.map((e) => (
            <Job key={e.item.id} entry={e} anchor={`${id}-${e.item.id}`} t={t} />
          ))}
        </ol>
      ) : null}
      {main.length > MAX ? (
        <div className="st-after">
          <ShowMore open={open} onToggle={() => setOpen((v) => !v)} />
        </div>
      ) : null}
    </Board>
  );
}

const year = (d: string | undefined) => d?.match(/\d{4}/)?.[0];

/**
 * The years a job covers, from the config's own dates (MM.YYYY or YYYY): the oldest position's start and the newest's
 * end, "Now" while it runs; null without a year.
 */
export function span(positions: { start: string; end?: string }[], now: string): [string, string | null] | null {
  const from = year(positions.at(-1)?.start);
  if (!from) return null;
  const to = positions[0]?.end ? year(positions[0].end) : now;
  return [from, !to || to === from ? null : to];
}

/** One row: the dates and place, the company and role, then the description and the plain lines under it. */
function Job({ entry: { item, index, dates }, anchor, t }: { entry: Entry; anchor: string; t: SectionStrings }) {
  const [role, ...later] = item.positions;
  const last = dates.length - 1;
  const from = dates[last]?.[0];
  const where = role?.where;
  const skills = item.positions.flatMap((p) => p.skills);
  return (
    <li id={anchor} data-pf-item={index} className="st-job" data-now={item.current || undefined}>
      <p className="st-when">
        {from ? (
          <span>
            <span className="sr-only">{t.employmentPeriod}: </span>
            {item.side ? `${t.partTime} · ` : null}
            {from} – {dates[0]?.[1] ?? t.present}
          </span>
        ) : item.side ? (
          <span>{t.partTime}</span>
        ) : null}
        {where ? <bdi>{where}</bdi> : null}
      </p>
      <div className="st-job-head">
        <h3 className="st-job-co">
          {item.href ? (
            <a href={item.href} {...away(item.href)}>
              <bdi>{marks(item.company)}</bdi>
              {isHttps(item.href) ? <span className="sr-only">{t.newTab}</span> : null}
            </a>
          ) : (
            <bdi>{marks(item.company)}</bdi>
          )}
        </h3>
        {role ? (
          <p className="st-role" dir="auto">
            {marks(role.title)}
          </p>
        ) : null}
      </div>
      <div className="st-job-body">
        {role?.description ? <p dir="auto">{marks(role.description)}</p> : null}
        {role?.highlights.length ? (
          <ul className="st-lines">
            {role.highlights.map((h, j) => (
              <li key={j} dir="auto">
                {marks(h)}
              </li>
            ))}
          </ul>
        ) : null}
        {later.length ? (
          <ul className="st-lines">
            {later.map((p, i) => (
              <li key={i} dir="auto">
                <strong>{marks(p.title)}</strong>
                {' · '}
                <span className="sr-only">{t.employmentPeriod}: </span>
                {dates[i + 1]?.[0]} – {dates[i + 1]?.[1] ?? t.present}
                {p.where && p.where !== where ? (
                  <>
                    {' · '}
                    <bdi>{p.where}</bdi>
                  </>
                ) : null}
                {p.description ? (
                  <>
                    {'. '}
                    {marks(p.description)}
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {skills.length ? (
          <p className="st-plain" dir="auto">
            <bdi>{skills.join(' · ')}</bdi>
          </p>
        ) : null}
      </div>
    </li>
  );
}
