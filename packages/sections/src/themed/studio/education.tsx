import { Picture, type VariantProps } from '@portfolioforge/engine';
import { Tag } from '@portfolioforge/themes/classic';
import type { EducationContent } from '../../education/schema';
import { Board, HeadTile, period, shortYear, tones, titleOf } from './kit';

/** A tile per school with its years as a big number pair ('18–'22); certifications as a row of small tiles. */
export default function StudioEducation({ content, tokens, ctx }: VariantProps<EducationContent>) {
  const tone = tones(tokens);
  const t = ctx.strings.section;
  return (
    <Board>
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'education') }} />
      {content.items.map((item, index) => (
        <div key={index} data-pf-item={index} data-tile="m" data-tone={tone(index)} className="st-school">
          {item.start || item.end ? (
            <p className="st-years">
              <span className="sr-only">{t.studyPeriod}</span>
              {item.start ? shortYear(item.start) : null}–{item.end ? shortYear(item.end) : t.present}
            </p>
          ) : null}
          {item.logo ? (
            <span className="st-logo st-logo-wide">
              <Picture
                image={item.logo}
                assets={ctx.assets}
                basePath={ctx.basePath}
                fallbackAlt=""
                className="size-full object-contain"
              />
            </span>
          ) : null}
          <h3 className="st-title">{item.school}</h3>
          {item.degree ? (
            <p className="font-semibold">
              <span className="sr-only">{t.degree}</span>
              {item.degree}
            </p>
          ) : null}
          {item.description ? <p className="whitespace-pre-wrap">{item.description}</p> : null}
          {item.skills.length ? (
            <ul className="st-stickers">
              {item.skills.map((s) => (
                <li key={s}>
                  <Tag>{s}</Tag>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
      {content.certifications.length ? (
        <div className="st-wide">
          <h3 className="st-label">{t.certifications}</h3>
          <div className="st-board">
            {content.certifications.map((c, i) => (
              <div key={c.title + i} data-tile="s" className="st-cert">
                <p className="font-semibold">{c.title}</p>
                <p className="st-small">
                  {c.by} · <span className="tabular-nums">{period(c.date, ctx.language)}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Board>
  );
}
