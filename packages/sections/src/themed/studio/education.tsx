import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import type { EducationContent } from '../../education/schema';
import { Board, HeadTile, headOf, period } from './kit';

/**
 * The schools as tiles of the fifth and sixth inks in turn, growing to fill each row; under them the certificates as
 * paper tiles, each with its year on a round yellow seal. Logos are left out: a ragged column of them reads worse.
 */
export default function StudioEducation({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <Board>
      <HeadTile ctx={headOf(ctx, 'education')} count={content.items.length || undefined} />
      <div className="st-edu">
        {content.items.length ? (
          <ol className="st-schools" role="list">
            {content.items.map((item, index) => (
              <li key={index} data-pf-item={index} className="st-tile st-school" data-tile={index % 2 ? '6' : '5'}>
                {item.start || item.end ? (
                  <p className="st-label">
                    <span className="sr-only">{t.studyPeriod}</span>
                    {item.start ? period(item.start, ctx.language) : null}–
                    {item.end ? period(item.end, ctx.language) : t.present}
                  </p>
                ) : null}
                <h3 className="st-school-title">
                  <bdi>{marks(item.school)}</bdi>
                </h3>
                {item.degree ? (
                  <p className="st-role" dir="auto">
                    <span className="sr-only">{t.degree}</span>
                    {marks(item.degree)}
                  </p>
                ) : null}
                {item.description ? (
                  <p className="whitespace-pre-wrap" dir="auto">
                    {marks(item.description)}
                  </p>
                ) : null}
                {item.skills.length ? (
                  <p className="st-plain" dir="auto">
                    <bdi>{item.skills.join(' · ')}</bdi>
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        ) : null}
        {content.certifications.length ? (
          <div className="st-certs">
            <h3 className="sr-only">{t.certifications}</h3>
            <ul className="st-certs-list" role="list">
              {content.certifications.map((c, i) => (
                <li key={c.title + i} className="st-tile st-cert-tile">
                  <span className="st-seal" aria-hidden="true">
                    {c.date.match(/\d{4}/)?.[0] ?? period(c.date, ctx.language)}
                  </span>
                  <div>
                    <p className="font-bold">
                      <bdi>{marks(c.title)}</bdi>
                    </p>
                    <p className="st-meta">
                      <bdi>{c.by}</bdi>
                      <span className="sr-only"> · {period(c.date, ctx.language)}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </Board>
  );
}
