import { check } from '../../check';
import type { Check } from '../types';

/** What `pnpm validate` would refuse. Missing alt text is left to the `alt-text` check, which names the picture. */
export const problems: Check = {
  id: 'problems',
  category: 'content',
  run: (config) =>
    check(config)
      .issues.filter((i) => !/^assets\..+\.alt$/.test(i.path))
      .map((i) => ({ id: `problem:${i.path}:${i.message}`, message: `Fix: ${i.message}.`, weight: 5, path: i.path }))
};
