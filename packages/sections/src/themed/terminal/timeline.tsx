'use client';
// The experience log of experience.tsx, in the browser part: formatDuration lives in the kind's client view.
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceContent, ExperienceItemData } from '../../experience/schema';
import { formatDuration } from '../../experience/view';
import { ext } from './kit';
import { More } from './more';
import { period } from './text';

/** As the kind's own variant: three main jobs, the rest behind "more"; side work all shown. */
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
  language
}: {
  id: string;
  content: ExperienceContent;
  t: SectionStrings;
  labels: { more: string; less: string };
  /** The page's language, `ctx.language`, for the dates. */
  language: string;
}) {
  const row = (item: ExperienceItemData, index: number) => {
    const company = item.href ? (
      <a href={item.href} {...ext(item.href)}>
        <bdi>{item.company}</bdi>
      </a>
    ) : (
      <bdi>{item.company}</bdi>
    );
    return (
      <li key={item.id} id={`${id}-${item.id}`} data-pf-item={index} data-slot="panel" className="term-co term-block">
        <ol className="term-steps">
          {item.positions.map((p, i) => {
            const duration = formatDuration(p.start, p.end, undefined, t);
            return (
              <li key={i} className="term-step">
                <span className="term-dot rail-nodes" aria-hidden />
                <div className="term-step-top">
                  <h3 className="term-step-title">
                    <bdi>{p.title}</bdi>
                    <span aria-hidden> — </span>
                    <span className="sr-only">, </span>
                    {company}
                  </h3>
                  <p className="term-when">
                    <span className="sr-only">{t.employmentPeriod}: </span>
                    <bdi suppressHydrationWarning>{period(p.start, language)}</bdi>
                    <span aria-hidden> – </span>
                    <bdi suppressHydrationWarning>{p.end ? period(p.end, language) : t.present}</bdi>
                    {duration ? <span suppressHydrationWarning> · {duration}</span> : null}
                    {p.where ? (
                      <>
                        {' · '}
                        <bdi>{p.where}</bdi>
                      </>
                    ) : null}
                  </p>
                </div>
                {p.description ? (
                  <p className="term-step-text" dir="auto">
                    {p.description}
                  </p>
                ) : null}
                {p.highlights.length ? (
                  <ul className="term-step-list">
                    {p.highlights.map((h) => (
                      <li key={h} className="term-dash" dir="auto">
                        {h}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {p.skills.length ? (
                  <p className="term-trail">
                    {p.skills.map((s) => (
                      <span key={s} data-slot="tag">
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
  const main = content.items.map((item, i) => [item, i] as const).filter(([item]) => !item.side);
  const side = content.items.map((item, i) => [item, i] as const).filter(([item]) => item.side);
  return (
    <>
      <More className="term-out term-log" max={MAX} items={main.map(([item, i]) => row(item, i))} labels={labels} />
      {side.length ? (
        <div className="term-out">
          <h3 className="term-sub">
            <span aria-hidden>## </span>
            {t.partTime}
          </h3>
          <ul className="term-log">{side.map(([item, i]) => row(item, i))}</ul>
        </div>
      ) : null}
    </>
  );
}
