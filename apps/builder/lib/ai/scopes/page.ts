import { z } from 'zod';
import { SectionInstance, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import type { Scope } from './types';

type Item = { id: string; kind: string; enabled: boolean };

const kinds = Object.keys(registry) as [string, ...string[]];
const Item = z.strictObject({
  id: SectionInstance.shape.id,
  kind: z.enum(kinds),
  enabled: z.boolean().describe('false hides the section')
});

/**
 * The page: which sections it has, in which order, shown or hidden. A kept section keeps its content, layout and
 * title; a new id is a new section of that kind with its first layout and the kind's sample content, as "Add a
 * section" makes it.
 */
export const page: Scope = {
  id: 'page',
  label: 'the list of sections on the page',
  root: 'sections',
  schema: (config) => {
    const was = new Map(config.sections.map((s) => [s.id, s.kind]));
    return z
      .strictObject({
        sections: z
          .array(Item)
          .max(60)
          .superRefine((items, ctx) => {
            const seen = new Set<string>();
            items.forEach(({ id, kind }, i) => {
              if (seen.has(id)) ctx.addIssue({ code: 'custom', message: 'Duplicate section id', path: [i, 'id'] });
              seen.add(id);
              const old = was.get(id);
              if (old && old !== kind)
                ctx.addIssue({
                  code: 'custom',
                  message: `Section "${id}" is a ${old} section; a new section needs a new id`,
                  path: [i, 'kind']
                });
            });
          })
      })
      .describe(
        'The sections of the page, top to bottom. Reorder, remove, hide or add items. Keep the id and kind of every ' +
          'section you keep. A new section needs a new id (lowercase letters, numbers and dashes) and a kind; it ' +
          'starts with sample content that the person fills in later.'
      );
  },
  read: (config) => ({ sections: config.sections.map(({ id, kind, enabled }) => ({ id, kind, enabled })) }),
  write: (config, _target, value) => {
    const old = new Map(config.sections.map((s) => [s.id, s]));
    const sections = (value as { sections: Item[] }).sections.map(({ id, kind, enabled }) => {
      const kept = old.get(id);
      if (kept) return kept.enabled === enabled ? kept : { ...kept, enabled };
      const def = registry[kind as keyof typeof registry]!;
      return { id, kind: def.kind, variant: Object.keys(def.variants)[0]!, enabled, content: def.defaults };
    });
    return { ...config, sections } as PortfolioConfig;
  }
};
