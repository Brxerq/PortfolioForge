import { registry } from '@portfolioforge/sections';
import { updateSection } from '../../history';
import type { Scope } from './types';

/** One section's content (`target.sectionId`), checked with that section kind's schema. */
export const section: Scope = {
  id: 'section',
  label: 'one section',
  root: 'sections',
  schema: (config, { sectionId }) => {
    const kind = config.sections.find((s) => s.id === sectionId)?.kind;
    return (kind && registry[kind]?.schema) || null;
  },
  read: (config, { sectionId }) => config.sections.find((s) => s.id === sectionId)?.content,
  write: (config, { sectionId }, content) => updateSection(config, sectionId ?? '', { content })
};
