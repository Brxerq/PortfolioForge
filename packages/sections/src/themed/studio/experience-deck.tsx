'use client';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { ShowMore, Tag } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceItemData } from '../../experience/schema';
import { Board, HeadTile } from './kit';

/** As many main jobs as the kind's own variant shows before "Show more". */
const MAX = 3;
/** Each card's lean, in turn. */
const TILTS = [-2, 1.5, -1, 2, -1.5, 1];
type Entry = { item: ExperienceItemData; index: number; tone: number; logo: ReactNode; dates: (string | null)[][] };

export function Deck({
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
  const deck = (group: Entry[]) => (
    <div className="st-deck">
      {group.map((e, i) => (
        <Card
          key={e.item.id}
          entry={e}
          anchor={`${id}-${e.item.id}`}
          lean={TILTS[i % TILTS.length]!}
          on={group.length - i}
          t={t}
          now={now}
        />
      ))}
    </div>
  );
  return (
    <Board>
      <HeadTile ctx={ctx} />
      {deck(open ? main : main.slice(0, MAX))}
      {main.length > MAX ? (
        <div className="st-wide">
          <ShowMore open={open} onToggle={() => setOpen((v) => !v)} />
        </div>
      ) : null}
      {side.length ? (
        <div className="st-wide">
          <h3 className="st-label">{t.partTime}</h3>
          {deck(side)}
        </div>
      ) : null}
    </Board>
  );
}

/** One job: the company, then each position with its dates, text, highlights and skills as stickers. */
function Card({
  entry: { item, index, tone, logo, dates },
  anchor,
  lean,
  on,
  t,
  now
}: {
  entry: Entry;
  anchor: string;
  lean: number;
  /** The stacking order: the first card lies on top. */
  on: number;
  t: SectionStrings;
  now: string;
}) {
  return (
    <article
      id={anchor}
      data-pf-item={index}
      data-tile="card"
      data-tone={tone}
      style={{ '--st-tilt': `${lean}deg`, zIndex: on } as CSSProperties}
    >
      <div className="st-card-head">
        {logo ? <span className="st-logo">{logo}</span> : null}
        <h3 className="st-title">
          {item.href ? (
            <a href={item.href} target="_blank" rel="noopener noreferrer">
              {item.company}
            </a>
          ) : (
            item.company
          )}
        </h3>
        {item.current ? <Tag className="st-now">{now}</Tag> : null}
      </div>
      {item.positions.map((p, i) => (
        <div key={i} className="st-pos">
          <h4 className="st-pos-title">{p.title}</h4>
          <p className="st-small">
            <span className="sr-only">{t.employmentPeriod}: </span>
            {dates[i]?.[0]} – {dates[i]?.[1] ?? t.present}
            {p.where ? ` · ${p.where}` : null}
          </p>
          {p.description ? <p>{p.description}</p> : null}
          {p.highlights.length ? (
            <ul className="st-bullets">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          ) : null}
          {p.skills.length ? (
            <ul className="st-stickers">
              {p.skills.map((s) => (
                <li key={s}>
                  <Tag>{s}</Tag>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </article>
  );
}
