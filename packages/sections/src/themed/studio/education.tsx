import { Picture, type VariantProps } from '@portfolioforge/engine';
import { Tag } from '@portfolioforge/themes/classic';
import { marks } from '../../hero/rich';
import type { EducationContent } from '../../education/schema';
import { Board, HeadTile, period, titleOf } from './kit';

/** A row per school: the years large at the start, the school and its degree beside them; certifications as a list. */
export default function StudioEducation({ content, ctx }: VariantProps<EducationContent>) {
  const t = ctx.strings.section;
  return (
    <Board>
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'education') }} />
      <ol className="st-rows" role="list">
        {content.items.map((item, index) => (
          <li key={index} data-pf-item={index} className="st-row">
            <div className="st-row-lead">
              {item.start || item.end ? (
                <p className="st-years">
                  <span className="sr-only">{t.studyPeriod}</span>
                  {item.start ? period(item.start, ctx.language) : null}–
                  {item.end ? period(item.end, ctx.language) : t.present}
                </p>
              ) : null}
            </div>
            <div className="st-row-body">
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
                <h3 className="st-pos-title">
                  <bdi>{marks(item.school)}</bdi>
                </h3>
              </div>
              {item.degree ? (
                <p className="st-meta" dir="auto">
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
                  {item.skills.map((s) => (
                    <li key={s}>
                      <Tag>
                        <bdi>{s}</bdi>
                      </Tag>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {content.certifications.length ? (
        <div className="st-after">
          <h3 className="st-sub">{t.certifications}</h3>
          <ul className="st-cols" role="list">
            {content.certifications.map((c, i) => (
              <li key={c.title + i}>
                <p className="font-bold">
                  <bdi>{marks(c.title)}</bdi>
                </p>
                <p className="st-meta">
                  <bdi>{c.by}</bdi> · <span className="tabular-nums">{period(c.date, ctx.language)}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Board>
  );
}
