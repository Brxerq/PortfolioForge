import { fill, messagesNow } from '../../i18n';
import { registry } from '@portfolioforge/sections';
import type { SectionKind } from '@portfolioforge/schema';
import type { Check } from '../types';
import { visibleSections } from '../walk';

/** Kinds drawn from the profile or from settings alone, so their own content can look empty and still show a lot. */
export const FROM_ELSEWHERE = new Set<SectionKind>(['hero', 'about', 'socials', 'contact', 'activity']);

/** Any non-blank text or any list item, however deep. Switches and numbers alone are not content. */
export const filled = (v: unknown): boolean =>
  typeof v === 'string'
    ? v.trim().length > 0
    : Array.isArray(v)
      ? v.length > 0
      : !!v && typeof v === 'object' && Object.values(v).some(filled);

/** Shown sections with nothing in them: no text and no list item anywhere in their content. */
export const emptySections: Check = {
  id: 'empty-sections',
  category: 'content',
  run: (config) =>
    visibleSections(config).flatMap(({ s, i }) => {
      if (FROM_ELSEWHERE.has(s.kind) || filled(s.content)) return [];
      const name = s.title || registry[s.kind]?.label || s.kind;
      return [
        {
          id: `empty-section:${s.id}`,
          message: fill(messagesNow().score.empty, { name }),
          weight: 3,
          path: `sections[${i}].content`
        }
      ];
    })
};
