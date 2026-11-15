import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { Head, Screen } from './kit';

/**
 * `$ cat stack.txt`: one row per group, its name on the start side and its skills as small outlined chips, each in the
 * next colour of the scheme's table.
 */
export default function TerminalSkills({ content, ctx }: VariantProps<SkillsContent>) {
  const groups = new Map<string, SkillsContent['items']>();
  for (const item of content.items) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    <Screen>
      <Head ctx={ctx} cmd="cat" args="stack.txt" />
      <div className="term-out term-stack">
        {[...groups].map(([group, items], g) => (
          <div
            key={group}
            data-pf-item={content.items.findIndex((item) => item.group === group)}
            className="term-group"
          >
            <h3 id={`${id}-g${g}`} className="term-group-name">
              <bdi>{group}</bdi>
            </h3>
            <ul className="term-tags" aria-labelledby={`${id}-g${g}`}>
              {items.map((item) => (
                <li key={item.name} data-slot="tag">
                  <bdi>{item.name}</bdi>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Screen>
  );
}
