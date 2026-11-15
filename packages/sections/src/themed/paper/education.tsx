import type { VariantProps } from '@portfolioforge/engine';
import type { EducationContent } from '../../education/schema';
import { Dates, PaperHeading, PaperPanel, RunIn } from './kit';

/**
 * A ruled list: dates on the start side, the school in small caps, the degree in italic, the description in full
 * (print has no fold); certificates as footnotes under it.
 */
export default function Ruled({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="education" />
      {content.items.length ? (
        <div className="pp-cv">
          {content.items.map((item, index) => (
            <div key={index} data-pf-item={index}>
              <p className="pp-cv-dates">
                {item.start || item.end ? <span className="sr-only">{t.studyPeriod}: </span> : null}
                <Dates start={item.start} end={item.end} present={t.present} />
              </p>
              <div className="pp-position">
                <h3 className="pp-caps pp-company">
                  <bdi>{item.school}</bdi>
                </h3>
                {item.degree ? (
                  <p className="pp-role">
                    <span className="sr-only">{t.degree}: </span>
                    <bdi>{item.degree}</bdi>
                  </p>
                ) : null}
                {item.description ? (
                  <p dir="auto" className="pp-pre">
                    {item.description}
                  </p>
                ) : null}
                <RunIn items={item.skills} />
              </div>
            </div>
          ))}
        </div>
      ) : null}
      {content.certifications.length ? (
        <div className="pp-footnotes">
          <h3 className="pp-kicker">{t.certifications}</h3>
          <ol>
            {content.certifications.map((cert, i) => (
              <li key={cert.title + i} className="pp-note">
                <sup aria-hidden>
                  <bdi dir="ltr">{i + 1}</bdi>
                </sup>{' '}
                <bdi>{cert.title}</bdi>, <bdi>{cert.by}</bdi>
                {cert.date ? (
                  <>
                    {', '}
                    <bdi className="pp-dates">{cert.date}</bdi>
                  </>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </PaperPanel>
  );
}
