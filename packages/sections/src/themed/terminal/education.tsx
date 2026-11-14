import type { VariantProps } from '@portfolioforge/engine';
import type { EducationContent } from '../../education/schema';
import { Head, Screen } from './kit';
import { period } from './text';

/**
 * `$ tree education/`: each school a folder, its degree, years and text as leaves, its skills as tags; the
 * certifications a `certs/` folder of `title — by, date` leaves. The tree lines are borders, not characters.
 */
export default function TerminalEducation({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <Screen>
      <Head ctx={ctx} cmd="tree" args="education/" />
      <div className="term-out">
        <p className="term-key" aria-hidden>
          <bdi dir="ltr">education/</bdi>
        </p>
        <ul className="term-tree">
          {content.items.map((item, index) => (
            <li key={index} data-pf-item={index}>
              <h3 className="term-folder">
                {item.school}
                <span aria-hidden>/</span>
              </h3>
              <ul className="term-tree">
                {item.degree ? (
                  <li>
                    <span className="sr-only">{t.degree}</span>
                    {item.degree}
                  </li>
                ) : null}
                {item.start || item.end ? (
                  <li className="term-dim">
                    <span className="sr-only">{t.studyPeriod}</span>
                    <bdi dir="ltr">
                      {item.start ? period(item.start, ctx.language) : ''}–
                      {item.end ? period(item.end, ctx.language) : t.present}
                    </bdi>
                  </li>
                ) : null}
                {item.description ? <li className="term-dim">{item.description}</li> : null}
                {item.skills.length ? (
                  <li className="term-tags">
                    {item.skills.map((s) => (
                      <span key={s} data-slot="tag">
                        #{s}
                      </span>
                    ))}
                  </li>
                ) : null}
              </ul>
            </li>
          ))}
          {content.certifications.length ? (
            <li>
              <h3 className="term-folder">
                <span className="sr-only">{t.certifications}</span>
                <bdi dir="ltr" aria-hidden>
                  certs/
                </bdi>
              </h3>
              <ul className="term-tree">
                {content.certifications.map((cert) => (
                  <li key={cert.title}>
                    <strong>{cert.title}</strong>
                    <span className="term-dim">
                      {' — '}
                      {cert.by}
                      {cert.date ? `, ${period(cert.date, ctx.language)}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ) : null}
        </ul>
      </div>
    </Screen>
  );
}
