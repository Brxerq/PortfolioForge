import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { EducationContent } from '../../education/schema';
import { marks } from '../../hero/rich';
import { Heading, Tags } from './parts';

/**
 * Each school a row, in the person's order: the years and a pixel at the start, the school, the degree and what it
 * was beside them. The certifications follow as a plain list.
 */
export default function ForgeEducation({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <div className="forge-scene forge-education" data-slot="panel">
      <Heading ctx={ctx} />
      <ol className="forge-rows">
        {content.items.map((item, index) => (
          <li
            key={index}
            data-pf-item={index}
            className="forge-row"
            data-current={item.start && !item.end ? '' : undefined}
          >
            <p className="forge-label forge-when">
              <span className="rail-nodes" aria-hidden />
              {item.start || item.end ? (
                <span>
                  <span className="sr-only">{t.studyPeriod}</span>
                  <bdi>{item.start}</bdi> – <bdi>{item.end ?? t.present}</bdi>
                </span>
              ) : null}
            </p>
            <h3 className="forge-title">
              {item.logo ? (
                <span className="forge-logo">
                  <Picture
                    image={item.logo}
                    assets={ctx.assets}
                    basePath={ctx.basePath}
                    fallbackAlt=""
                    className="size-full object-contain"
                  />
                </span>
              ) : null}
              <bdi>{marks(item.school)}</bdi>
            </h3>
            {item.degree ? (
              <p className="forge-body" dir="auto">
                <span className="sr-only">{t.degree}</span>
                {marks(item.degree)}
              </p>
            ) : null}
            {item.description ? (
              <p className="forge-label" dir="auto">
                {marks(item.description)}
              </p>
            ) : null}
            <Tags items={item.skills} />
          </li>
        ))}
      </ol>
      {content.certifications.length ? (
        <div className="forge-certs">
          <h3 className="forge-label">{t.certifications}</h3>
          <ul className="forge-list">
            {content.certifications.map((cert, i) => (
              <li key={i}>
                <span className="forge-list-name" dir="auto">
                  {marks(cert.title)}
                </span>
                <span className="forge-label">
                  <bdi>{cert.by}</bdi> · <bdi>{cert.date}</bdi>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
