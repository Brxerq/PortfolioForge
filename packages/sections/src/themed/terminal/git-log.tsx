'use client';
// The git log of experience.tsx, in the browser part: formatDuration lives in the kind's client view.
import type { SectionStrings } from '@portfolioforge/themes';
import type { ExperienceContent, ExperienceItemData } from '../../experience/schema';
import { formatDuration } from '../../experience/view';
import { ext } from './kit';
import { More } from './more';
import { period, shortHash } from './text';

/** As the kind's own variant: three main jobs, the rest behind "more"; side work all shown. */
const MAX = 3;

export function GitLog({
  id,
  content,
  t,
  skills,
  labels,
  language
}: {
  id: string;
  content: ExperienceContent;
  t: SectionStrings;
  /** The trailer's label, in the page's language. */
  skills: string;
  labels: { more: string; less: string };
  /** The page's language, `ctx.language`, for the dates. */
  language: string;
}) {
  const row = (item: ExperienceItemData, index: number) => (
    <li key={item.id} id={`${id}-${item.id}`} data-pf-item={index} data-slot="panel" className="term-branch term-block">
      <h3 className="term-branch-label">
        <span className="term-graph" aria-hidden>
          *
        </span>{' '}
        {item.current ? (
          <bdi dir="ltr" className="term-ref">
            <span aria-hidden>(HEAD -&gt; main) </span>
            <span className="sr-only">{t.current}</span>
          </bdi>
        ) : null}
        <span className="term-key">
          (
          {item.href ? (
            <a href={item.href} {...ext(item.href)}>
              {item.company}
            </a>
          ) : (
            item.company
          )}
          )
        </span>
      </h3>
      <ol className="term-commits">
        {item.positions.map((p, i) => {
          const duration = formatDuration(p.start, p.end, undefined, t);
          return (
            <li key={i} className="term-commit">
              <p>
                <span className="term-graph" aria-hidden>
                  *
                </span>{' '}
                <bdi dir="ltr" className="term-dim" aria-hidden>
                  {shortHash(`${item.company}\n${p.title}`)}
                </bdi>{' '}
                <strong>{p.title}</strong>
              </p>
              <p className="term-meta">
                <span className="sr-only">{t.employmentPeriod}: </span>
                <bdi dir="ltr" suppressHydrationWarning>
                  {period(p.start, language)}..{p.end ? period(p.end, language) : t.present}
                </bdi>
                {duration ? <span suppressHydrationWarning> ({duration})</span> : null}
                {p.where ? <> · {p.where}</> : null}
              </p>
              {p.description || p.highlights.length ? (
                <div className="term-body">
                  {p.description ? <p>{p.description}</p> : null}
                  {p.highlights.length ? (
                    <ul>
                      {p.highlights.map((h) => (
                        <li key={h} className="term-dash">
                          {h}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
              {p.skills.length ? (
                <p className="term-body term-trailer">
                  <span className="term-dim">{skills}:&nbsp;</span>
                  <span className="term-tags">
                    {p.skills.map((s) => (
                      <span key={s} data-slot="tag">
                        {s}
                      </span>
                    ))}
                  </span>
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </li>
  );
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
