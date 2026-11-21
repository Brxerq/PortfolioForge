import type { VariantProps } from '@portfolioforge/engine';
import { themeOptionValues } from '@portfolioforge/schema';
import { Strip } from '@portfolioforge/themes/studio-strip';
import type { Words } from '@portfolioforge/themes/words/studio';
import type { SkillsContent } from '../../skills/schema';
import { Board, HeadTile, inkCount, tile, titleOf } from './kit';

/**
 * One strip per group: the group's name on a tile of the next ink, its skills in a strip on the ink beside it, every
 * other strip running the other way. The strips move with themeOptions.studio.marquee (and motion); else still rows.
 */
export default function StudioSkills({ content, tokens, ctx }: VariantProps<SkillsContent>) {
  const groups = [...new Set(content.items.map((s) => s.group))];
  const run = Boolean(themeOptionValues(tokens.themeOptions, 'studio').marquee);
  const inks = inkCount(tokens.themeOptions);
  return (
    <Board className="st-skills">
      <HeadTile
        ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'skills') }}
        count={content.items.length || undefined}
      />
      {groups.length ? (
        <div className="st-skill-rows">
          {groups.map((group, g) => {
            const id = `${ctx.headingId}-${g}`;
            return (
              <div
                key={group}
                data-pf-item={content.items.findIndex((s) => s.group === group)}
                className="st-skill-row"
              >
                <h3 id={id} className="st-tile st-skill-group" data-tile={tile(g, inks)} dir="auto">
                  {group}
                </h3>
                <Strip
                  items={content.items.filter((s) => s.group === group).map((s) => s.name)}
                  run={run}
                  reverse={g % 2 === 1}
                  pause={(ctx.words as Words).pauseMarquee}
                  tags
                  labelledBy={id}
                />
              </div>
            );
          })}
        </div>
      ) : null}
    </Board>
  );
}
