import { registry } from '@portfolioforge/sections';
import type { Check } from '../types';
import { blank, record, visibleSections } from '../walk';

/**
 * Shown sections with nothing in them: every list in the content is empty, or, with no lists, every text is
 * blank. Sections made of switches only (contact, socials) have neither and never count as empty.
 */
export const emptySections: Check = {
  id: 'empty-sections',
  category: 'content',
  run: (config) =>
    visibleSections(config).flatMap(({ s, i }) => {
      const values = Object.values(record(s.content) ?? {});
      const lists = values.filter(Array.isArray);
      const texts = values.filter((v) => typeof v === 'string');
      const empty = lists.length ? lists.every((l) => !l.length) : texts.length > 0 && texts.every(blank);
      if (!empty) return [];
      const name = s.title || registry[s.kind]?.label || s.kind;
      return [
        {
          id: `empty-section:${s.id}`,
          message: `"${name}" is shown but empty. Fill it in or hide it.`,
          weight: 3,
          path: `sections[${i}].content`
        }
      ];
    })
};
