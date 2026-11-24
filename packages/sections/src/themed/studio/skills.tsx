import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { Board, HeadTile, headOf, inkCount, tile } from './kit';

/**
 * One filled tile per group, the inks in turn from the third: the group's name as a label, its skills stacked in large
 * type. No body text. The tiles grow, so every row is full.
 */
export default function StudioSkills({ content, tokens, ctx }: VariantProps<SkillsContent>) {
  const groups = [...new Set(content.items.map((s) => s.group))];
  const inks = inkCount(tokens.themeOptions);
  return (
    <Board className="st-skills">
      <HeadTile ctx={headOf(ctx, 'skills')} count={content.items.length || undefined} />
      {groups.length ? (
        <ul className="st-stack" role="list">
          {groups.map((group, g) => (
            <li
              key={group}
              data-pf-item={content.items.findIndex((s) => s.group === group)}
              className="st-tile st-stack-tile"
              data-tile={tile(g + 2, inks)}
            >
              <h3 className="st-label" dir="auto">
                {group}
              </h3>
              <ul className="st-stack-names" role="list">
                {content.items
                  .filter((s) => s.group === group)
                  .map((s, i) => (
                    <li key={i} dir="auto">
                      {s.name}
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : null}
    </Board>
  );
}
