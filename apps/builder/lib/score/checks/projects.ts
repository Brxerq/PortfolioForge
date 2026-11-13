import type { Check, Suggestion } from '../types';
import { blank, record, visibleSections } from '../walk';

/** Projects with no description, or no link to see them. */
export const projects: Check = {
  id: 'projects',
  category: 'content',
  run: (config) =>
    visibleSections(config)
      .filter(({ s }) => s.kind === 'projects')
      .flatMap(({ s, i }) => {
        const items = record(s.content)?.items;
        if (!Array.isArray(items)) return [];
        return items.flatMap((raw, j) => {
          const item = record(raw);
          if (!item) return [];
          const at = `sections[${i}].content.items[${j}]`;
          const name = blank(item.title) ? `Project ${j + 1}` : String(item.title);
          const out: Suggestion[] = [];
          if (blank(item.description))
            out.push({
              id: `project-description:${s.id}:${j}`,
              message: `Say what "${name}" is and what you did.`,
              weight: 2,
              path: `${at}.description`,
              skill: 'tighten-projects'
            });
          if (blank(item.link))
            out.push({
              id: `project-link:${s.id}:${j}`,
              message: `Add a link to "${name}".`,
              weight: 1,
              path: `${at}.link`,
              skill: 'tighten-projects'
            });
          return out;
        });
      })
};
