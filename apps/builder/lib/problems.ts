import { stringsFor } from '@portfolioforge/engine';
import type { Issue, PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { fill, langNow, messagesNow } from './i18n';
import { hintFor, pathLabel } from './labels';
import { stepFor } from './score/go';

/**
 * A section kind's name in the builder's language: the name the page gives a section with no title. English
 * keeps the registry's name, which says more in the "Add a section" list ("Custom section").
 */
export const kindLabel = (kind: string, lang: string = langNow()) =>
  (lang === 'en' ? undefined : (stringsFor(lang).sections as Record<string, string>)[kind]) ??
  registry[kind as keyof typeof registry]?.label ??
  kind;

/** A section's name as the rail shows it. */
export const sectionLabel = (s: PortfolioConfig['sections'][number]) => s.title || kindLabel(s.kind);

/** One problem in the person's words: where it is ("Experience · item 2 · Company") and whether a step shows it. */
export type Problem = { path: string; where: string; message: string; opens: boolean };

/** The problems of a draft, one per field, in the words of the builder's form. */
export function problemsOf(config: PortfolioConfig, issues: Issue[], m = messagesNow()): Problem[] {
  const seen = new Set<string>();
  return issues.flatMap((i) => {
    const path = i.path.replace(/\.asset$/, '');
    if (seen.has(path)) return [];
    seen.add(path);
    const section = /^sections\[(\d+)\]/.exec(path);
    const head = path.split(/[.[]/)[0]!;
    const s = section ? config.sections[Number(section[1])] : undefined;
    const step =
      head === 'profile' || head === 'site'
        ? m.bar.steps[head]
        : head === 'look' || head === 'decor' || head === 'chrome'
          ? m.bar.steps.design
          : s
            ? sectionLabel(s)
            : '';
    // The item a field sits in: the first list index below the step ("items[1].links[0].href" is item 2).
    const inner = section ? path.slice(section[0].length) : path.slice(head.length);
    const item = /\[(\d+)\]\./.exec(inner);
    const field = /^\[\d+\]$/.test(inner) || !inner ? '' : pathLabel(path);
    // A path no step shows (an upload entry) stays as it is: no label would be clearer.
    const where = step
      ? [step, item && fill(m.bar.item, { n: Number(item[1]) + 1 }), field].filter(Boolean).join(' · ')
      : path;
    return [{ path, where, message: plain(path, i.message), opens: stepFor(config, path) !== null }];
  });
}

/** A "must match pattern /…/" check in the words of the field's form hint ("Like 2026-01-31"), when it has one. */
function plain(path: string, message: string) {
  const pattern = /must match pattern \/(.+)\/$/.exec(message)?.[1];
  const key =
    path
      .replace(/\[\d+\]$/, '')
      .split('.')
      .pop() ?? '';
  return (pattern && hintFor(key, { pattern })) || message;
}
