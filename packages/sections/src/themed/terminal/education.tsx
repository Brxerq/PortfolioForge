import type { VariantProps } from '@portfolioforge/engine';
import type { EducationContent } from '../../education/schema';
import { marks } from '../../hero/rich';
import { Head, Screen } from './kit';
import { period } from './text';

/**
 * `$ cat education.md`: the same timeline as experience. Each school a dot with the degree in its colour and the
 * years beside it, the school under it, then the text and the skills. The certifications follow as more dots.
 */
export default function TerminalEducation({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <Screen>
      <Head ctx={ctx} file={(name) => `${name}.md`} />
      <ol className="term-out term-log">
        {content.items.map((item, index) => (
          <li key={index} data-pf-item={index} className="term-co">
            <div className="term-step">
              <span className="term-dot rail-nodes" aria-hidden />
              <div className="term-step-top">
                <h3 className="term-step-title">
                  <bdi>{marks(item.degree || item.school)}</bdi>
                </h3>
                {item.start || item.end ? (
                  <p className="term-when">
                    <span className="sr-only">{t.studyPeriod}: </span>
                    {item.start ? <bdi>{period(item.start, ctx.language)}</bdi> : null}
                    <span aria-hidden> – </span>
                    <bdi>{item.end ? period(item.end, ctx.language) : t.present}</bdi>
                  </p>
                ) : null}
              </div>
              {item.degree ? (
                <p className="term-step-text">
                  <bdi>{marks(item.school)}</bdi>
                </p>
              ) : null}
              {item.description ? (
                <p className="term-step-list" dir="auto">
                  {marks(item.description)}
                </p>
              ) : null}
              {item.skills.length ? (
                <p className="term-trail">
                  {item.skills.map((s) => (
                    <span key={s} data-slot="tag">
                      {s}
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {content.certifications.length ? (
        <>
          {/* Its own list after the schools: the line ends at the last school, the dots take the next colours. */}
          <h3 className="term-sub">{t.certifications}</h3>
          <ol className="term-out term-log">
            {content.certifications.map((cert) => (
              <li key={cert.title} className="term-co">
                <div className="term-step">
                  <span className="term-dot rail-nodes" aria-hidden />
                  <div className="term-step-top">
                    <p className="term-step-title">
                      <bdi>{marks(cert.title)}</bdi>
                    </p>
                    <p className="term-when">
                      <bdi>{cert.by}</bdi>
                      {cert.date ? (
                        <>
                          {' · '}
                          <bdi>{period(cert.date, ctx.language)}</bdi>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </>
      ) : null}
    </Screen>
  );
}
