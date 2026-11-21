import { Picture, type VariantProps } from '@portfolioforge/engine';
import { Tag } from '@portfolioforge/themes/classic';
import { marks } from '../../hero/rich';
import type { EducationContent } from '../../education/schema';
import { Board, HeadTile, period, titleOf } from './kit';

/** The schools as tiles, the first on an ink and the rest in outline; each certificate with its year on a round seal. */
export default function StudioEducation({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <Board>
      <HeadTile
        ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'education') }}
        count={content.items.length || undefined}
      />
      <div className="st-edu">
        {content.items.length ? (
          <ol className="st-schools" role="list">
            {content.items.map((item, index) => (
              <li
                key={index}
                data-pf-item={index}
                className="st-tile st-school"
                data-tile={index === 0 ? '2' : undefined}
              >
                {item.start || item.end ? (
                  <p className="st-label">
                    <span className="sr-only">{t.studyPeriod}</span>
                    {item.start ? period(item.start, ctx.language) : null}–
                    {item.end ? period(item.end, ctx.language) : t.present}
                  </p>
                ) : null}
                <div className="st-pos-head">
                  {item.logo ? (
                    <span className="st-logo">
                      <Picture
                        image={item.logo}
                        assets={ctx.assets}
                        basePath={ctx.basePath}
                        fallbackAlt=""
                        className="size-full object-contain"
                      />
                    </span>
                  ) : null}
                  <h3 className="st-card-title">
                    <bdi>{marks(item.school)}</bdi>
                  </h3>
                </div>
                {item.degree ? (
                  <p className="font-bold" dir="auto">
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
                  <ul className="st-tags">
                    {item.skills.map((s, j) => (
                      <li key={j}>
                        <Tag>
                          <bdi>{s}</bdi>
                        </Tag>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ol>
        ) : null}
        {content.certifications.length ? (
          <div className="st-certs">
            <h3 className="sr-only">{t.certifications}</h3>
            <ul className="st-cert-stack" role="list">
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
