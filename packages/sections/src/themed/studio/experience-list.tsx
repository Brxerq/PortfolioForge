'use client';
import { useState, type ReactNode } from 'react';
import { ShowMore, Tag } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { ExperienceItemData } from '../../experience/schema';
import { Board, HeadTile, away, tile } from './kit';

/** As many main jobs as the kind's own variant shows before "Show more". */
const MAX = 3;
type Entry = { item: ExperienceItemData; index: number; logo: ReactNode; dates: (string | null)[][] };

/** A small job: no highlights, one short role. It sits as a card three to a row, not a whole ticket. */
const small = ({ item }: Entry) =>
  item.positions.length < 2 && item.positions.every((p) => !p.highlights.length && (p.description ?? '').length < 160);

/**
 * The jobs as tickets: a current job on an ink, a past one with more to say in outline, each with its years on a round
 * sticker; small jobs and side work as cards three to a row.
 */
export function Jobs({
  ctx,
  entries,
  t,
  now,
  since,
  inks
}: {
  ctx: { headingId: string; title: string };
  entries: Entry[];
  t: SectionStrings;
  now: string;
  since?: string;
  inks: number;
}) {
  const [open, setOpen] = useState(false);
  const id = ctx.headingId.replace(/-title$/, '');
  const main = entries.filter((e) => !e.item.side);
  const shown = open ? main : main.slice(0, MAX);
  const tickets = shown.filter((e) => !small(e));
  const cards = [...shown.filter(small), ...entries.filter((e) => e.item.side)];
  let ink = 0;
  return (
    <Board>
      <HeadTile ctx={ctx} count={since} />
      {tickets.length ? (
        <ol className="st-tickets" role="list">
          {tickets.map((e) => (
            <Ticket
              key={e.item.id}
              entry={e}
              anchor={`${id}-${e.item.id}`}
              ink={e.item.current ? tile(ink++, inks) : undefined}
              t={t}
              now={now}
            />
          ))}
        </ol>
      ) : null}
      {cards.length ? (
        <ul className="st-cards" role="list">
          {cards.map((e) => (
            <Card key={e.item.id} entry={e} anchor={`${id}-${e.item.id}`} t={t} />
          ))}
        </ul>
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

function Company({ item, t, className }: { item: ExperienceItemData; t: SectionStrings; className: string }) {
  return (
    <h3 className={className}>
      {item.href ? (
        <a href={item.href} {...away(item.href)}>
          <bdi>{marks(item.company)}</bdi>
          {isHttps(item.href) ? <span className="sr-only">{t.newTab}</span> : null}
        </a>
      ) : (
        <bdi>{marks(item.company)}</bdi>
      )}
    </h3>
  );
}

/** A ticket: the years on a round sticker, the company large, then each role with its dates, text and skills. */
function Ticket({
  entry: { item, index, logo, dates },
  anchor,
  ink,
  t,
  now
}: {
  entry: Entry;
  anchor: string;
  ink?: string;
  t: SectionStrings;
  now: string;
}) {
  const years = span(item.positions, now);
  const where = item.positions[0]?.where;
  return (
    <li id={anchor} data-pf-item={index} className="st-tile st-ticket" data-tile={ink}>
      {years ? (
        // The exact dates are read out with each role below.
        <p className="st-yr" aria-hidden="true">
          <span>{years[0]}</span>
          {years[1] ? <span>{years[1]}</span> : null}
        </p>
      ) : null}
      <div className="st-ticket-lead">
        {logo ? <span className="st-logo">{logo}</span> : null}
        <Company item={item} t={t} className="st-ticket-co" />
        {where || item.current ? (
          <p className="st-meta">
            {where ? <bdi>{where}</bdi> : null}
            {item.current ? <Tag className="st-now">{now}</Tag> : null}
          </p>
        ) : null}
      </div>
      <div className="st-roles">
        {item.positions.map((p, i) => (
          <div key={i} className="st-pos">
            <h4 className="st-pos-title" dir="auto">
              {marks(p.title)}
            </h4>
            <p className="st-meta">
              <span className="sr-only">{t.employmentPeriod}: </span>
              {dates[i]?.[0]} – {dates[i]?.[1] ?? t.present}
              {p.where && (i > 0 || p.where !== where) ? (
                <>
                  {' · '}
                  <bdi>{p.where}</bdi>
                </>
              ) : null}
            </p>
            {p.description ? <p dir="auto">{marks(p.description)}</p> : null}
            {p.highlights.length ? (
              <ul className="st-list">
                {p.highlights.map((h, j) => (
                  <li key={j} dir="auto">
                    {marks(h)}
                  </li>
                ))}
              </ul>
            ) : null}
            {p.skills.length ? (
              <ul className="st-tags">
                {p.skills.map((s, j) => (
                  <li key={j}>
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

/** A card: the dates as a label, the company, then the role in bold before its line. Side work is on the yellow ink. */
function Card({ entry: { item, index, dates }, anchor, t }: { entry: Entry; anchor: string; t: SectionStrings }) {
  const last = dates.length - 1;
  return (
    <li id={anchor} data-pf-item={index} className="st-tile st-card" data-tile={item.side ? '3' : undefined}>
      <p className="st-label">
        {item.side ? `${t.partTime} · ` : null}
        <span className="sr-only">{t.employmentPeriod}: </span>
        {dates[last]?.[0]} – {dates[0]?.[1] ?? t.present}
      </p>
      <Company item={item} t={t} className="st-card-title" />
      {item.positions.map((p, i) => (
        <p key={i} dir="auto">
          <strong>{marks(p.title)}.</strong> {p.description ? marks(p.description) : null}
        </p>
      ))}
      {item.positions[0]?.skills.length ? (
        <ul className="st-tags">
          {item.positions[0].skills.map((s, j) => (
            <li key={j}>
              <Tag>
                <bdi>{s}</bdi>
              </Tag>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
