import type { CSSProperties } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { PaperHeading, PaperPanel } from './kit';

/** A book index: the groups side by side, each under a list head, each skill on its own dotted row. */
export default function Index({ content, ctx }: VariantProps<SkillsContent>) {
  const groups = new Map<string, string[]>();
  for (const item of content.items) groups.set(item.group, [...(groups.get(item.group) ?? []), item.name]);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="skills" />
      <div className="pp-groups" style={{ '--pp-n': Math.min(groups.size, 7) } as CSSProperties}>
        {[...groups].map(([group, names]) => (
          <div key={group} data-pf-item={content.items.findIndex((item) => item.group === group)}>
            <h3 className="pp-listhead">
              <bdi>{group}</bdi>
            </h3>
            <ul className="pp-ledger">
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
