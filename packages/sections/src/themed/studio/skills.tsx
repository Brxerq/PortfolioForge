import type { CSSProperties } from 'react';
import type { SectionContext, VariantProps } from '@portfolioforge/engine';
import { Tag } from '@portfolioforge/themes/classic';
import { themeOptionValues } from '@portfolioforge/schema';
import type { SkillsContent } from '../../skills/schema';
import type { Words } from '@portfolioforge/themes/words/studio';
import { Board, hash, HeadTile, tones, titleOf } from './kit';
import { Marquee } from './marquee';

type Named = { skills?: unknown };

/**
 * How often each skill is named by an experience position or a project (case-insensitive): no field holds a
 * skill's strength, so it is counted from the page.
 */
export function uses(sections: SectionContext['sections']) {
  const count = new Map<string, number>();
  const add = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const s of new Set(list.filter((x): x is string => typeof x === 'string').map((x) => x.toLowerCase())))
      count.set(s, (count.get(s) ?? 0) + 1);
  };
  for (const { kind, content } of sections) {
    const items = (content as { items?: (Named & { positions?: Named[] })[] }).items ?? [];
    if (kind === 'experience') for (const job of items) for (const p of job.positions ?? []) add(p.skills);
    if (kind === 'projects') for (const project of items) add(project.skills);
  }
  return count;
}

/** Three sticker sizes: never named, named, and named most (at least 60% of the top count). */
export const step = (n: number, max: number) => (n === 0 ? 1 : n >= max * 0.6 ? 3 : 2);

/** The sticker sheet: each skill a die-cut sticker coloured by group, sized by use; a marquee of names on top. */
export default function StudioSkills({ content, tokens, ctx }: VariantProps<SkillsContent>) {
  const tone = tones(tokens);
  const count = uses(ctx.sections);
  const max = Math.max(1, ...count.values());
  const groups = [...new Set(content.items.map((s) => s.group))];
  const marquee = themeOptionValues(tokens.themeOptions, 'studio').marquee && content.items.length > 0;
  return (
    <Board>
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'skills') }} />
      {marquee ? (
        <Marquee names={content.items.map((s) => s.name)} tone={tone(1)} pause={(ctx.words as Words).pauseMarquee} />
      ) : null}
      {content.items.length ? (
        <div data-tile="f" className="st-sheet-board">
          {groups.map((group, g) => {
            const id = `${ctx.headingId}-${g}`;
            return (
              <div key={group} data-pf-item={content.items.findIndex((s) => s.group === group)} className="st-group">
                <p id={id} className="st-label">
                  {group}
                </p>
                <ul aria-labelledby={id} className="st-stickers">
                  {content.items
                    .filter((s) => s.group === group)
                    .map((s, i) => (
                      <li
                        key={i}
                        data-tone={tone(g)}
                        data-strength={step(count.get(s.name.toLowerCase()) ?? 0, max)}
                        style={{ '--st-rot': `${(hash(s.name) % 9) - 4}deg` } as CSSProperties}
                      >
                        <Tag>{s.name}</Tag>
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
