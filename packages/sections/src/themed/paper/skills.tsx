import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { entries, PaperHeading, PaperPanel } from './kit';

/** A book index: one column per group under a heavy rule, each skill on its own dotted row. */
export default function Index({ content, ctx }: VariantProps<SkillsContent>) {
  const groups = new Map<string, string[]>();
  for (const item of content.items) groups.set(item.group, [...(groups.get(item.group) ?? []), item.name]);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="skills" opener="running" kicker={entries(ctx, content.items.length)} />
      <div className="pp-ledger">
        {[...groups].map(([group, names]) => (
          <div key={group} data-pf-item={content.items.findIndex((item) => item.group === group)}>
            <h3 className="pp-kicker">
              <bdi>{group}</bdi>
            </h3>
            <ul>
              {names.map((name, j) => (
                <li key={j}>
                  <bdi data-slot="tag">{name}</bdi>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </PaperPanel>
  );
}
