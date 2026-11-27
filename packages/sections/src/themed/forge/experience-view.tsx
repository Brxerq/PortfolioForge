'use client';
import { useState, type ReactNode } from 'react';
import { plain } from '@portfolioforge/schema/marks';
import { ShowMore } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceItemData } from '../../experience/schema';
import { formatDuration, useNow } from '../../experience/view';
import { marks } from '../../hero/rich';
import { Tags } from './parts';
import type { Words } from '@portfolioforge/themes/words/forge';

/** As Classic: the first 3 main roles, the rest behind "Show more", side work apart under "Part-time". */
const MAX = 3;
/** The track (a wide screen) has a stop for each of the first 12 main roles; forge.css pairs stop n with row n. */
const STOPS = 12;
type Entry = { item: ExperienceItemData; index: number; logo: ReactNode };

export function ForgeRail({
  id,
  entries,
  t,
  words,
  fold
}: {
  id: string;
  entries: Entry[];
  t: SectionStrings;
  words: Words;
  /** False on a section's own page and on a home page with a View all link (`folds`): every item shows. */
  fold: boolean;
}) {
  const [open, setOpen] = useState(false);
  const now = useNow();
  const main = entries.filter((e) => !e.item.side);
  const side = entries.filter((e) => e.item.side);
  const max = fold ? MAX : Infinity;
  const rail = (group: Entry[], extra = Infinity) => (
    <ol className="forge-rows">
      {group.map(({ item, index, logo }, n) => {
        const first = item.positions[0];
        const last = item.positions[item.positions.length - 1];
        return (
          <li
            key={item.id}
            id={`${id}-${item.id}`}
            // A row behind "Show more" is marked only once open, as Classic marks only the rows it draws.
            data-pf-item={n >= extra && !open ? undefined : index}
            data-current={item.current || undefined}
            data-more={n >= extra ? '' : undefined}
            className="forge-row forge-job"
          >
            {/* The whole span at the company, newest end first; each role has its own dates below. */}
            <p className="forge-label forge-when">
              <span className="rail-nodes" aria-hidden />
              <span>
                <span className="sr-only">{t.employmentPeriod}: </span>
                <bdi>{last?.start}</bdi> – <bdi>{first?.end ?? t.present}</bdi>
              </span>
            </p>
            <h3 className="forge-title forge-company">
              {logo ? <span className="forge-logo">{logo}</span> : null}
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  <bdi>{marks(item.company)}</bdi>
                  <span className="sr-only">{t.newTab}</span>
                </a>
              ) : (
                <bdi>{marks(item.company)}</bdi>
              )}
              {item.current ? <span className="sr-only"> ({t.current})</span> : null}
            </h3>
            <div className="forge-positions">
              {item.positions.map((p, i) => {
                const duration = formatDuration(p.start, p.end, now, t);
                return (
                  <div key={i} className="forge-position">
                    <h4 dir="auto">{marks(p.title)}</h4>
                    {/* One role: its dates are the row's, at the start. More: each role says its own. */}
                    <p className="forge-label">
                      {item.positions.length > 1 ? (
                        <>
                          <span className="sr-only">{t.employmentPeriod}: </span>
                          <bdi>{p.start}</bdi> – <bdi>{p.end ?? t.present}</bdi>
                          {' · '}
                        </>
                      ) : null}
                      {/* A job still going counts up to today, so the built page can be a month behind. */}
                      {duration ? <span>{duration}</span> : null}
                      {p.where ? (
                        <>
                          {duration ? ' · ' : null}
                          <bdi>{p.where}</bdi>
                        </>
                      ) : null}
                    </p>
                    {p.description ? (
                      <p className="forge-body" dir="auto">
                        {marks(p.description)}
                      </p>
                    ) : null}
                    {p.highlights.length ? (
                      <ul className="forge-highlights">
                        {p.highlights.map((h, j) => (
                          <li key={j} dir="auto">
                            {marks(h)}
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
        );
      })}
    </ol>
  );
  const stops = main.slice(0, STOPS);
  return (
    <>
      {/*
       * A wide screen: the roles as stops on a track, a radio group that shows one role's row below (forge.css, no
       * script). The rows stay in the page, so a narrow screen, a reader and the print show them all as a list.
       */}
      <div className="forge-trackbar">
        {stops.length > 1 ? (
          <div className="forge-track" role="radiogroup" aria-labelledby={`${id}-title`}>
            {stops.map(({ item, logo }, n) => {
              const first = item.positions[0];
              const last = item.positions[item.positions.length - 1];
              return (
                <label key={item.id} className="forge-stop" data-current={item.current || undefined}>
                  <input type="radio" name={`${id}-stop`} defaultChecked={n === 0} className="sr-only" />
                  <span className="forge-knob" aria-hidden />
                  {/* A company without a logo gets its first letter on the tile, so every stop has one. */}
                  <span className="forge-logo" data-letter={logo ? undefined : ''}>
                    {logo ?? <span aria-hidden>{[...plain(item.company)][0]}</span>}
                  </span>
                  <span className="forge-stop-name">
                    <bdi>{marks(item.company)}</bdi>
                  </span>
                  <span className="forge-label">
                    <bdi>{last?.start}</bdi> – <bdi>{first?.end ?? t.present}</bdi>
                  </span>
                </label>
              );
            })}
          </div>
        ) : null}
        {/* At the track line's end: a quiet link that shows every role as the list (forge.css hides "Show more" then). */}
        {stops.length > 1 && main.length > 1 ? (
          <p className="forge-all">
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? words.viewFewer : words.viewAll} <span aria-hidden>»</span>
            </button>
          </p>
        ) : null}
      </div>
      <div
        className="forge-rail"
        data-open={open ? '' : undefined}
        data-stops={stops.length > 1 && !open ? '' : undefined}
      >
        {rail(main, max)}
      </div>
      {main.length > max ? <ShowMore className="forge-showmore" open={open} onToggle={() => setOpen(!open)} /> : null}
      {side.length ? (
        <>
          <h3 className="forge-label forge-sub">{t.partTime}</h3>
          {rail(side)}
        </>
      ) : null}
    </>
  );
}
