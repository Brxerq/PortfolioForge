import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { EducationContent } from '../../education/schema';
import { Heading, Tags } from './parts';

/** The last 4-digit year in a date text, for the order of the stair. */
const year = (text?: string) => Number(text?.match(/\d{4}(?!.*\d{4})/)?.[0] ?? NaN);

/**
 * A stair of plinths rising from the start, oldest lowest, on one floor line: school, degree and dates on each face,
 * the description under. The certifications are small lit plates on the top step.
 */
export default function ForgeEducation({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  // Oldest first by the end (or start) year; without years the list is taken as newest first, so it turns round.
  const steps = content.items.map((item, index) => ({ item, index, y: year(item.end) || year(item.start) })).reverse();
  if (steps.every((s) => !Number.isNaN(s.y))) steps.sort((a, b) => a.y - b.y);

  return (
    <div className="forge-scene" data-slot="panel">
      <Heading ctx={ctx} />
      <ol className="forge-stair forge-col">
        {steps.map(({ item, index }, k) => (
          <li key={index} data-pf-item={index} className="forge-step" style={{ ['--k' as string]: Math.min(k, 5) }}>
            <div className="forge-plinth forge-step-face">
              {item.logo ? (
                <span className="forge-step-logo">
                  <Picture
                    image={item.logo}
                    assets={ctx.assets}
                    basePath={ctx.basePath}
                    fallbackAlt=""
                    className="size-full object-contain"
                  />
                </span>
              ) : null}
              <h3>{item.school}</h3>
              {item.degree ? (
                <p>
                  <span className="sr-only">{t.degree}</span>
                  {item.degree}
                </p>
              ) : null}
              {item.start || item.end ? (
                <p className="forge-label">
                  <span className="sr-only">{t.studyPeriod}</span>
                  <bdi>{item.start}</bdi> – <bdi>{item.end ?? t.present}</bdi>
                </p>
              ) : null}
            </div>
            {item.description ? <p className="forge-step-text">{item.description}</p> : null}
            <Tags items={item.skills} />
          </li>
        ))}
      </ol>
      {content.certifications.length ? (
        <div className="forge-col forge-plates-wrap">
          <h3 className="forge-label">{t.certifications}</h3>
          <ul className="forge-plates">
            {content.certifications.map((cert) => (
              <li key={cert.title} className="forge-plate">
                <span className="forge-lamp" aria-hidden />
                <span>
                  <strong>{cert.title}</strong>
                  <span className="forge-label">
                    {' '}
                    {cert.by} · <bdi>{cert.date}</bdi>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
