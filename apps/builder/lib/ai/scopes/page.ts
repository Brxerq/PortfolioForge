import { z } from 'zod';
import { SectionInstance, type PortfolioConfig } from '@portfolioforge/schema';
import { layoutsFor } from '@portfolioforge/engine';
import { registry } from '@portfolioforge/sections';
import type { Scope } from './types';

type Item = { id: string; kind: string; enabled: boolean; variant?: string; title?: string };

const kinds = Object.keys(registry) as [string, ...string[]];
const defOf = (kind: string) => registry[kind as keyof typeof registry]!;
const variants = [...new Set(Object.values(registry).flatMap((d) => Object.keys(d!.variants)))] as [
  string,
  ...string[]
];
const Item = z.strictObject({
  id: SectionInstance.shape.id,
  kind: z.enum(kinds),
  enabled: z.boolean().describe('false hides the section'),
  variant: z.enum(variants).optional().describe("The section's layout: one its kind has"),
  title: SectionInstance.shape.title.describe('The section title; empty uses the default title')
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
            items.forEach(({ id, kind, variant }, i) => {
              if (variant && kinds.includes(kind) && !(variant in layoutsFor(defOf(kind), config.look.theme)))
                ctx.addIssue({
                  code: 'custom',
                  message: `A ${kind} section has the layouts ${Object.keys(layoutsFor(defOf(kind), config.look.theme)).join(', ')}`,
                  path: [i, 'variant']
                });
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
          'section you keep. You may change the layout (variant) and title of a section. A new section needs a new id (lowercase letters, numbers and dashes) and a kind; its ' +
          'content is filled from the instruction in the next step, with sample text where the instruction gives none.'
      );
  },
  read: (config) => ({
    sections: config.sections.map(({ id, kind, enabled, variant, title }) => ({
      id,
      kind,
      enabled,
      variant,
      ...(title !== undefined && { title })
    }))
  }),
  write: (config, _target, value) => {
    const old = new Map(config.sections.map((s) => [s.id, s]));
    const sections = (value as { sections: Item[] }).sections.map((item) => {
      const { id, kind, enabled } = item;
      const kept = old.get(id);
      // Left out: kept as it is. An empty title goes back to the default.
      const variant = item.variant ?? kept?.variant ?? Object.keys(defOf(kind).variants)[0]!;
      const title = 'title' in item ? item.title || undefined : kept?.title;
      if (kept)
        return kept.enabled === enabled && kept.variant === variant && kept.title === title
          ? kept
          : { ...kept, enabled, variant, title };
      const def = defOf(kind);
      return { id, kind: def.kind, variant, enabled, ...(title && { title }), content: def.defaults };
    });
    return { ...config, sections } as PortfolioConfig;
  },
  guide: (config) =>
    'You cannot make a new kind of section or layout: when no kind fits the request, pick the closest one, and ' +
    'custom for free text. The kinds, what each is for, and the layouts each has:\n' +
    Object.values(registry)
      .map(
        (d) =>
          `- ${d!.kind} (${d!.label}): ${d!.aiGuide ? `${d!.aiGuide} ` : ''}Layouts: ${Object.keys(layoutsFor(d!, config.look.theme)).join(', ')}`
      )
      .join('\n')
};
