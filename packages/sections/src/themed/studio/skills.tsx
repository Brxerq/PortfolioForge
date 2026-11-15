import type { VariantProps } from '@portfolioforge/engine';
import { Tag } from '@portfolioforge/themes/classic';
import { themeOptionValues } from '@portfolioforge/schema';
import type { SkillsContent } from '../../skills/schema';
import type { Words } from '@portfolioforge/themes/words/studio';
import { Board, HeadTile, titleOf } from './kit';
import { Marquee } from './marquee';

/** The names running across the field in display type (themeOptions.studio.marquee), then each group as a column list. */
export default function StudioSkills({ content, tokens, ctx }: VariantProps<SkillsContent>) {
  const groups = [...new Set(content.items.map((s) => s.group))];
  const marquee = themeOptionValues(tokens.themeOptions, 'studio').marquee && content.items.length > 0;
  return (
    <Board className="st-skills">
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'skills') }} />
      {marquee ? <Marquee names={content.items.map((s) => s.name)} pause={(ctx.words as Words).pauseMarquee} /> : null}
      {content.items.length ? (
        <div className="st-groups">
          {groups.map((group, g) => {
            const id = `${ctx.headingId}-${g}`;
            return (
              <div key={group} data-pf-item={content.items.findIndex((s) => s.group === group)} className="st-group">
                <h3 id={id} className="st-sub" dir="auto">
                  {group}
                </h3>
                <ul aria-labelledby={id} className="st-names" role="list">
                  {content.items
                    .filter((s) => s.group === group)
                    .map((s, i) => (
                      <li key={i}>
                        <Tag>
                          <bdi>{s.name}</bdi>
                        </Tag>
                      </li>
                    ))}
                </ul>
              </div>
            );
          })}
        </div>
      ) : null}
    </Board>
  );
}
