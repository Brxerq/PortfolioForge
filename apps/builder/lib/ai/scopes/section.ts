import { z } from 'zod';
import { SectionInstance } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { updateSection } from '../../history';
import type { Scope } from './types';

const find = (config: Parameters<Scope['read']>[0], id?: string) => config.sections.find((s) => s.id === id);

/**
 * One section (`target.sectionId`), checked with that section kind's schema. With `target.full` the value also
 * holds `sectionLayout` (its variant) and `sectionTitle` (empty: the default title) beside the content fields,
 * so a reply with the content alone still fits and keeps both.
 */
export const section: Scope = {
  id: 'section',
  label: 'one section',
  root: 'sections',
  schema: (config, { sectionId, full }) => {
    const def = registry[find(config, sectionId)?.kind as keyof typeof registry];
    if (!def?.schema) return null;
    if (!full) return def.schema;
    // The layout and title ride beside the content fields, so the content must be an object.
    if (!(def.schema instanceof z.ZodObject)) throw new Error(`The ${def.kind} schema is not an object.`);
    return def.schema.extend({
      sectionLayout: z
        .enum(Object.keys(def.variants) as [string, ...string[]])
        .optional()
        .describe('The layout of the section'),
      sectionTitle: SectionInstance.shape.title.describe('The section title; empty uses the default title')
    });
  },
  read: (config, { sectionId, full }) => {
    const s = find(config, sectionId);
    if (!s || !full) return s?.content;
    return { ...(s.content as object), sectionLayout: s.variant, sectionTitle: s.title ?? '' };
  },
  write: (config, { sectionId, full }, value) => {
    if (!full) return updateSection(config, sectionId ?? '', { content: value });
    const { sectionLayout, sectionTitle, ...content } = value as Record<string, unknown> & {
      sectionLayout?: string;
      sectionTitle?: string;
    };
    const old = find(config, sectionId);
    return updateSection(config, sectionId ?? '', {
      content,
      variant: sectionLayout ?? old?.variant,
      title: sectionTitle === undefined ? old?.title : sectionTitle || undefined
    });
  }
};
