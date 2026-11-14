import { fill, messagesNow } from '../../i18n';
import { renderIssues } from '@portfolioforge/engine';
import { parseConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import type { Check } from '../types';

/**
 * What `pnpm validate` would refuse. `check()` stops at the first parse failure and hides the render problems;
 * here both count, so fixing a parse problem cannot bring new ones into the score. Missing alt text is left to the
 * `alt-text` check, which names the picture.
 */
export const problems: Check = {
  id: 'problems',
  category: 'content',
  run: (config) => {
    const parsed = parseConfig(config);
    let render: ReturnType<typeof renderIssues> = [];
    try {
      render = renderIssues(config, registry);
    } catch {
      // A config that does not parse can break the render checks; its parse problems still count.
    }
    const seen = new Set<string>();
    return [...(parsed.ok ? [] : parsed.issues), ...render].flatMap((i) => {
      const id = `problem:${i.path}:${i.message}`;
      if (/^assets\..+\.alt$/.test(i.path) || seen.has(id)) return [];
      seen.add(id);
      return [{ id, message: fill(messagesNow().score.problem, { message: i.message }), weight: 5, path: i.path }];
    });
  }
};
