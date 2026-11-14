import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { skillUses } from './latin';
import { Heading } from './parts';

type Item = SkillsContent['items'][number];

/**
 * Embers: each skill a glowing coal with its name as a plain label beside it, laid along a dark floor line per
 * group. The coal's glow (5 steps) and size (3 steps) come from how often the experience and projects name it;
 * the most used first, then page order.
 */
export default function ForgeSkills({ content, ctx }: VariantProps<SkillsContent>) {
  const uses = skillUses(ctx.sections);
  const used = (item: Item) => uses.get(item.name.toLowerCase()) ?? 0;
  const top = Math.max(1, ...content.items.map(used));
  const groups = new Map<string, Item[]>();
  for (const item of content.items) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);

  return (
    <div className="forge-scene" data-slot="panel">
      <Heading ctx={ctx} />
      <div className="forge-embers forge-col">
        {[...groups].map(([group, items]) => (
          <div key={group} className="forge-floor" data-pf-item={content.items.findIndex((i) => i.group === group)}>
            <h3 className="forge-label">{group}</h3>
            <ul className="forge-coals">
              {/* A stable sort: equal counts keep page order. */}
              {[...items]
                .sort((a, b) => used(b) - used(a))
                .map((item) => {
                  const n = used(item);
                  const heat = n ? Math.max(1, Math.round((n / top) * 4)) : 0;
                  return (
                    <li
                      key={item.name}
                      className="forge-coal"
                      data-heat={heat}
                      data-size={heat > 3 ? 2 : heat > 1 ? 1 : 0}
                    >
                      <span className="forge-dot" aria-hidden />
                      <span data-slot="tag">{item.name}</span>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
