import { fill, messagesNow } from '../../i18n';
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
          const name = blank(item.title) ? fill(messagesNow().score.project, { n: j + 1 }) : String(item.title);
          const out: Suggestion[] = [];
          if (blank(item.description))
            out.push({
              id: `project-description:${s.id}:${j}`,
              message: fill(messagesNow().score.projectDescription, { name }),
              weight: 2,
              path: `${at}.description`,
              skill: 'tighten-projects'
            });
          if (blank(item.link))
            out.push({
              id: `project-link:${s.id}:${j}`,
              message: fill(messagesNow().score.projectLink, { name }),
              weight: 1,
              path: `${at}.link`
            });
          return out;
        });
      })
};
