'use client';
import { useState, type ReactNode } from 'react';
import { ShowMore, Tag } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { ExperienceItemData } from '../../experience/schema';
import { Board, HeadTile, away } from './kit';

/** As many main jobs as the kind's own variant shows before "Show more". */
const MAX = 3;
type Entry = { item: ExperienceItemData; index: number; logo: ReactNode; dates: (string | null)[][] };

/** The jobs as rows: the company large at the start, each position with its dates and text beside it. */
export function Jobs({
  ctx,
  entries,
  t,
  now
}: {
  ctx: { headingId: string; title: string };
  entries: Entry[];
  t: SectionStrings;
  now: string;
}) {
  const [open, setOpen] = useState(false);
  const id = ctx.headingId.replace(/-title$/, '');
  const main = entries.filter((e) => !e.item.side);
  const side = entries.filter((e) => e.item.side);
  const rows = (group: Entry[]) => (
    <ol className="st-rows" role="list">
      {group.map((e) => (
        <Job key={e.item.id} entry={e} anchor={`${id}-${e.item.id}`} t={t} now={now} />
      ))}
    </ol>
  );
  return (
    <Board>
      <HeadTile ctx={ctx} />
      {rows(open ? main : main.slice(0, MAX))}
      {main.length > MAX ? (
        <div className="st-after">
          <ShowMore open={open} onToggle={() => setOpen((v) => !v)} />
        </div>
      ) : null}
      {side.length ? (
        <div className="st-after">
          <h3 className="st-sub">{t.partTime}</h3>
          {rows(side)}
        </div>
      ) : null}
    </Board>
  );
}

const year = (d: string | undefined) => d?.match(/\d{4}/)?.[0];

/**
 * The years a job covers, from the config's own dates (MM.YYYY or YYYY): the oldest position's start to the newest's
 * end, "Now" while it runs; null without a year.
 */
export function span(positions: { start: string; end?: string }[], now: string) {
  const from = year(positions.at(-1)?.start);
  if (!from) return null;
  const to = positions[0]?.end ? year(positions[0].end) : now;
  return !to || to === from ? from : `${from}–${to}`;
}

/** One job: the company (and its logo), then each position with its dates, text, highlights and skills. */
function Job({
  entry: { item, index, logo, dates },
  anchor,
  t,
  now
}: {
  entry: Entry;
  anchor: string;
  t: SectionStrings;
  now: string;
}) {
  return (
    <li id={anchor} data-pf-item={index} className="st-row">
      {span(item.positions, now) ? (
        // The poster's headline; the exact dates are read out with each position below.
        <p className="st-big-years" aria-hidden="true">
          {/* The word for now in its own span, so a script the display face lacks can be set as heavy as the digits. */}
          {span(item.positions, now)!
            .split(/(\d+|–)/)
            .map((part, i) =>
              part && !/^(\d+|–)$/.test(part) ? (
                <span key={i} className="st-years-word">
                  {part}
                </span>
              ) : (
                part
              )
            )}
        </p>
      ) : null}
      <div className="st-row-lead">
        {logo ? <span className="st-logo">{logo}</span> : null}
        <h3 className="st-row-title">
          {item.href ? (
            <a href={item.href} {...away(item.href)}>
              <bdi>{marks(item.company)}</bdi>
              {isHttps(item.href) ? <span className="sr-only">{t.newTab}</span> : null}
            </a>
          ) : (
            <bdi>{marks(item.company)}</bdi>
          )}
        </h3>
        {item.current ? <Tag className="st-now">{now}</Tag> : null}
      </div>
      <div className="st-row-body">
        {item.positions.map((p, i) => (
          <div key={i} className="st-pos">
            <h4 className="st-pos-title" dir="auto">
              {marks(p.title)}
            </h4>
            <p className="st-meta">
              <span className="sr-only">{t.employmentPeriod}: </span>
              {dates[i]?.[0]} – {dates[i]?.[1] ?? t.present}
              {p.where ? (
                <>
                  {' · '}
                  <bdi>{p.where}</bdi>
                </>
              ) : null}
            </p>
            {p.description ? <p dir="auto">{marks(p.description)}</p> : null}
            {p.highlights.length ? (
              <ul className="st-list">
                {p.highlights.map((h) => (
                  <li key={h} dir="auto">
                    {marks(h)}
                  </li>
                ))}
              </ul>
            ) : null}
            {p.skills.length ? (
              <ul className="st-tags">
                {p.skills.map((s) => (
                  <li key={s}>
                    <Tag>
                      <bdi>{s}</bdi>
                    </Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>
    </li>
  );
}
