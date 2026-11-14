import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { PaperHeading, PaperPanel, RunIn } from './kit';

/** A book index in columns: each group a bold sans head, its skills run in after it. */
export default function BookIndex({ content, ctx }: VariantProps<SkillsContent>) {
  const groups = new Map<string, string[]>();
  for (const item of content.items) groups.set(item.group, [...(groups.get(item.group) ?? []), item.name]);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} title="Skills" />
      <div className="pp-index">
        {[...groups].map(([group, names]) => (
          <div key={group} data-pf-item={content.items.findIndex((item) => item.group === group)} className="pp-entry">
            <h3 className="pp-entry-head">{group}</h3>
            <RunIn items={names} className="pp-runin-serif" />
          </div>
        ))}
      </div>
    </PaperPanel>
  );
}
