import type { VariantProps } from '@portfolioforge/engine';
import type { EducationContent } from '../../education/schema';
import { marks } from '../../hero/rich';
import { PaperHeading, PaperPanel, RunIn, Years } from './kit';

/**
 * Schools as chapters: the years as a margin note, the school in small caps, the degree in italic, the description
 * in full (print has no fold); certificates as footnotes under them, small type and no box.
 */
export default function Ruled({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="education" opener="running" />
      {content.items.length ? (
        <ol className="pp-chapters">
          {content.items.map((item, index) => (
            <li key={index} data-pf-item={index} className="pp-chapter">
              <p className="pp-chapter-margin">
                {item.start || item.end ? <span className="sr-only">{t.studyPeriod}: </span> : null}
                <Years start={item.start} end={item.end} present={t.present} />
              </p>
              <div className="pp-chapter-text">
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
                <RunIn items={item.skills} />
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {content.certifications.length ? (
        <div className="pp-footnotes">
          <h3 className="pp-kicker">{t.certifications}</h3>
          <ol>
            {content.certifications.map((cert, i) => (
              // dir auto: the parts and their commas keep one order, also on a right-to-left page.
              <li key={cert.title + i} className="pp-note" dir="auto">
                <bdi>{marks(cert.title)}</bdi>, <bdi>{cert.by}</bdi>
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
