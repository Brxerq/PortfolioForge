import type { VariantProps } from '@portfolioforge/engine';
import type { EducationContent } from '../../education/schema';
import { marks } from '../../hero/rich';
import { Dates, dateText, PaperHeading, PaperPanel, RunIn } from './kit';

/**
 * Schools as ruled stories on 7/12: the degree as the title, the school in italic, the years, the description;
 * the certifications as a ledger on 5/12, across a column rule.
 */
export default function Ruled({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="education" />
      <div className="pp-schooling" data-certs={content.certifications.length ? '' : undefined}>
        {content.items.length ? (
          <ol className="pp-schools">
            {content.items.map((item, index) => (
              <li key={index} data-pf-item={index} className="pp-school">
                {/* The dates first, over the degree, as the reference. */}
                {item.start || item.end ? (
                  <p className="pp-label">
                    <span className="sr-only">{t.studyPeriod}: </span>
                    <Dates start={item.start} end={item.end} present={t.present} language={ctx.language} />
                  </p>
                ) : null}
                <h3 className="pp-title">
                  <bdi>{marks(item.degree || item.school)}</bdi>
                </h3>
                {item.degree ? (
                  <p className="pp-second">
                    <bdi>{marks(item.school)}</bdi>
                  </p>
                ) : null}
                {item.description ? (
                  <p dir="auto" className="pp-pre">
                    {marks(item.description)}
                  </p>
                ) : null}
                <RunIn items={item.skills} />
              </li>
            ))}
          </ol>
        ) : null}
        {content.certifications.length ? (
          <div className="pp-certs">
            <h3 className="pp-listhead">{t.certifications}</h3>
            <ul className="pp-ledger">
              {content.certifications.map((cert, i) => (
                <li key={cert.title + i} dir="auto">
                  <p>
                    <bdi>{marks(cert.title)}</bdi>
                    <span className="pp-label">
                      <bdi>{cert.by}</bdi>
                    </span>
                  </p>
                  {cert.date ? <span className="pp-dates">{dateText(cert.date, ctx.language)}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </PaperPanel>
  );
}
