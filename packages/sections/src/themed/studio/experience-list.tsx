'use client';
import { useState, type ReactNode } from 'react';
import { ShowMore, Tag } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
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
      <div className="st-row-lead">
        {logo ? <span className="st-logo">{logo}</span> : null}
        <h3 className="st-row-title">
          {item.href ? (
            <a href={item.href} {...away(item.href)}>
              <bdi>{item.company}</bdi>
              {item.href.startsWith('https://') ? <span className="sr-only">{t.newTab}</span> : null}
            </a>
          ) : (
            <bdi>{item.company}</bdi>
          )}
        </h3>
        {item.current ? <Tag className="st-now">{now}</Tag> : null}
      </div>
      <div className="st-row-body">
        {item.positions.map((p, i) => (
          <div key={i} className="st-pos">
            <h4 className="st-pos-title" dir="auto">
              {p.title}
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
            {p.description ? <p dir="auto">{p.description}</p> : null}
            {p.highlights.length ? (
              <ul className="st-list">
                {p.highlights.map((h) => (
                  <li key={h} dir="auto">
                    {h}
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
