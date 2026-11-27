'use client';
// The experience log of experience.tsx, in the browser part: formatDuration lives in the kind's client view.
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceContent, ExperienceItemData } from '../../experience/schema';
import { formatDuration, useNow } from '../../experience/view';
import { marks } from '../../hero/rich';
import { ext } from './kit';
import { More } from './more';
import { period } from './text';

/** Three jobs, the rest behind "more". */
const MAX = 3;

/**
 * A timeline down the start side: each position a dot on the line, `title — company` in the company's own colour of
 * the scheme's table, the dates dim beside it, then the text, the highlights and the skills. One list item per company
 * (its `data-pf-item`), so a company's positions share a colour.
 */
export function ExperienceLog({
  id,
  content,
  t,
  labels,
  language,
  fold
}: {
  id: string;
  content: ExperienceContent;
  t: SectionStrings;
  labels: { more: string; less: string };
  /** The page's language, `ctx.language`, for the dates. */
  language: string;
  /** False on a section's own page and on a home page with a View all link (`folds`): every item shows. */
  fold: boolean;
}) {
  const now = useNow();
  const row = (item: ExperienceItemData, index: number) => {
    const company = item.href ? (
      <a href={item.href} {...ext(item.href)}>
        <bdi>{marks(item.company)}</bdi>
      </a>
    ) : (
      <bdi>{marks(item.company)}</bdi>
    );
    return (
      <li key={item.id} id={`${id}-${item.id}`} data-pf-item={index} data-slot="panel" className="term-co term-block">
        <ol className="term-steps">
          {item.positions.map((p, i) => {
            const duration = formatDuration(p.start, p.end, now, t);
            return (
              <li key={i} className="term-step">
                <span className="term-dot rail-nodes" aria-hidden />
                <div className="term-step-top">
                  <h3 className="term-step-title">
                    <bdi>{marks(p.title)}</bdi>
                    <span aria-hidden> — </span>
                    <span className="sr-only">, </span>
                    {company}
                  </h3>
                  <p className="term-when">
                    <span className="sr-only">{t.employmentPeriod}: </span>
                    <bdi suppressHydrationWarning>{period(p.start, language)}</bdi>
                    <span aria-hidden> – </span>
                    <bdi suppressHydrationWarning>{p.end ? period(p.end, language) : t.present}</bdi>
                    {duration ? <span> · {duration}</span> : null}
                    {p.where ? (
                      <>
                        {' · '}
                        <bdi>{p.where}</bdi>
                      </>
                    ) : null}
                    {item.side ? <> · {t.partTime}</> : null}
                  </p>
                </div>
                {p.description ? (
                  <p className="term-step-text" dir="auto">
                    {marks(p.description)}
                  </p>
                ) : null}
                {p.highlights.length ? (
                  <ul className="term-step-list">
                    {p.highlights.map((h, j) => (
                      <li key={j} className="term-dash" dir="auto">
                        {marks(h)}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {p.skills.length ? (
                  <p className="term-trail">
                    {p.skills.map((s, j) => (
                      <span key={j} data-slot="tag">
                        {s}
                      </span>
                    ))}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      </li>
    );
  };
  // Side work after the main jobs, in the same line, each marked part-time on its date line. As in Classic, the fold
  // holds main jobs only: side work always shows.
  const rows = (side: boolean) =>
    content.items.flatMap((item, i) => (Boolean(item.side) === side ? [row(item, i)] : []));
  return (
    <More
      className="term-out term-log"
      max={fold ? MAX : Infinity}
      items={rows(false)}
      tail={rows(true)}
      labels={labels}
    />
  );
}
