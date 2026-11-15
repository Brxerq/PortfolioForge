import { Fragment } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { PaperHeading, PaperPanel } from './kit';

/** A colophon: one running paragraph, each group a bold run-in head and its skills listed after it. */
export default function Colophon({ content, ctx }: VariantProps<SkillsContent>) {
  const groups = new Map<string, string[]>();
  for (const item of content.items) groups.set(item.group, [...(groups.get(item.group) ?? []), item.name]);
  // The page's own list words and commas ("a, b and c"; "a، b و c").
  const list = new Intl.ListFormat(ctx.language, { type: 'conjunction' });
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="skills" opener="centred" />
      <p className="pp-colophon-text" dir="auto">
        {[...groups].map(([group, names], i) => (
          <Fragment key={group}>
            {i ? ' ' : null}
            <span data-pf-item={content.items.findIndex((item) => item.group === group)} className="pp-entry">
              <strong className="pp-entry-head">
                <bdi>{group}</bdi>
              </strong>{' '}
              {list.formatToParts(names).map((part, j) =>
                part.type === 'element' ? (
                  <bdi key={j} data-slot="tag" className="pp-colophon-tag">
                    {part.value}
                  </bdi>
                ) : (
                  part.value
                )
              )}
              .
            </span>
          </Fragment>
        ))}
      </p>
    </PaperPanel>
  );
}
