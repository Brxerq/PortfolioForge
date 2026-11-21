import type { VariantProps } from '@portfolioforge/engine';
import type { EducationContent } from '../../education/schema';
import { marks } from '../../hero/rich';
import { Dates, dateText, entries, Filed, PaperHeading, PaperPanel, paperWords } from './kit';

/**
 * Schools as ruled rows, as the jobs: the years on the start side, the school in small caps, the degree in italic,
 * the description in full; certificates in small ruled boxes under them.
 */
export default function Ruled({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="education" opener="running" kicker={entries(ctx, content.items.length)} />
      {content.items.length ? (
        <ol className="pp-jobs">
          {content.items.map((item, index) => (
            <li key={index} data-pf-item={index} className="pp-job">
              <div className="pp-job-side">
                <p className="pp-when">
                  {item.start || item.end ? <span className="sr-only">{t.studyPeriod}: </span> : null}
                  <Dates start={item.start} end={item.end} present={t.present} language={ctx.language} />
                </p>
              </div>
              <div className="pp-roles">
                <div className="pp-run">
                  <h3 className="pp-smallcaps">
                    <bdi>{marks(item.school)}</bdi>
                  </h3>
                  {item.degree ? (
                    <p className="pp-role">
                      <span className="sr-only">{t.degree}: </span>
                      <bdi>{marks(item.degree)}</bdi>
                    </p>
                  ) : null}
                  {item.description ? (
                    <p dir="auto" className="pp-pre">
                      {marks(item.description)}
                    </p>
                  ) : null}
                  <Filed items={item.skills} label={paperWords(ctx).filed} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {content.certifications.length ? (
        <div className="pp-certs-block">
          <h3 className="pp-kicker pp-side-label">{t.certifications}</h3>
          <ul className="pp-certs">
            {content.certifications.map((cert, i) => (
              <li key={cert.title + i} className="pp-cert" dir="auto">
                {cert.date ? <p className="pp-label pp-dates">{dateText(cert.date, ctx.language)}</p> : null}
                <p className="pp-cert-title">
                  <bdi>{marks(cert.title)}</bdi>
                </p>
                <p className="pp-label">
                  <bdi>{cert.by}</bdi>
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </PaperPanel>
  );
}
