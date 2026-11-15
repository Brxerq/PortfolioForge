import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { skillUses } from './latin';
import { Heading } from './parts';

type Item = SkillsContent['items'][number];

/**
 * Each group one line of words: the group's name at the start, its skills beside it, the ones the experience and
 * projects name most first and in full ink, the rest a step softer.
 */
export default function ForgeSkills({ content, ctx }: VariantProps<SkillsContent>) {
  const uses = skillUses(ctx.sections);
  const used = (item: Item) => uses.get(item.name.toLowerCase()) ?? 0;
  const groups = new Map<string, Item[]>();
  for (const item of content.items) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);

  return (
    <div className="forge-scene forge-skills" data-slot="panel">
      <Heading ctx={ctx} />
      <dl className="forge-skillset">
        {[...groups].map(([group, items]) => (
          <div key={group} data-pf-item={content.items.findIndex((i) => i.group === group)}>
            <dt className="forge-label" dir="auto">
              {group}
            </dt>
            <dd>
              <ul className="forge-words">
                {/* A stable sort: equal counts keep page order. */}
                {[...items]
                  .sort((a, b) => used(b) - used(a))
                  .map((item, i) => (
                    <li key={i} data-used={used(item) ? '' : undefined}>
                      <span data-slot="tag">{item.name}</span>
                    </li>
                  ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
