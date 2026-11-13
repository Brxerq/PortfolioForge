import type { PortfolioConfig } from '@portfolioforge/schema';
import { labelFor } from '../labels';

/** The builder step that holds a config path. */
export type StepFor = { step: 'profile' } | { step: 'site' } | { step: 'design' } | { step: 'section'; id: string };

/** The step that holds `path`, and the path inside that step's form: `sections[2].content.items[0].link` -> `items[0].link`. */
export function stepFor(config: PortfolioConfig, path: string): { at: StepFor; field: string } {
  const section = /^sections\[(\d+)\](?:\.content)?\.?(.*)$/.exec(path);
  const id = section && config.sections[Number(section[1])]?.id;
  if (section && id) return { at: { step: 'section', id }, field: section[2]! };
  const [head, ...rest] = path.split('.');
  if (head === 'profile' || head === 'site') return { at: { step: head }, field: rest.join('.') };
  return { at: { step: 'design' }, field: '' };
}

/** The first label in `scope` whose own text (before any marker) is `text`. */
const labelIn = (scope: ParentNode, text: string) =>
  [...scope.querySelectorAll('label')].find((l) => l.childNodes[0]?.textContent?.trim() === text);

/**
 * Focuses the field at `field` inside the editor `root` (as `stepFor` gives it), opening list items on the way.
 * Fields are found by their labels, segment by segment. Falls back to the editor's heading.
 */
export function focusField(root: HTMLElement, field: string): HTMLElement | null {
  const parts = field.match(/[^.[\]]+/g) ?? [];
  let scope: ParentNode = root;
  let target: HTMLElement | null = null;
  for (let i = 0; i < parts.length; i++) {
    const key = parts[i]!;
    const index = /^\d+$/.test(parts[i + 1] ?? '') ? Number(parts[++i]) : null;
    if (index !== null) {
      const list = scope.querySelector(`[role='group'][aria-label="${CSS.escape(labelFor(key))}"]`);
      const item = list?.querySelectorAll<HTMLDetailsElement>(':scope > details.pf-item')[index];
      if (!item) break;
      item.open = true;
      scope = item.querySelector('.pf-item-body') ?? item;
      target = scope.querySelector<HTMLElement>('input, select, textarea');
      continue;
    }
    if (i < parts.length - 1) continue; // an object: its fields are drawn in the same form.
    const label = labelIn(scope, labelFor(key));
    target = label
      ? (label.htmlFor && document.getElementById(label.htmlFor)) ||
        label.querySelector<HTMLElement>('input, select, textarea')
      : // A list: its first item, or its Add button.
        (scope
          .querySelector(`[role='group'][aria-label="${CSS.escape(labelFor(key))}"]`)
          ?.querySelector<HTMLElement>('summary, .pf-add') ?? null);
  }
  // An uploaded picture: its alt text is what a suggestion about it asks for.
  target = target?.closest('.pf-picture')?.querySelector<HTMLElement>('.pf-picture-meta input') ?? target;
  target ??= root.querySelector<HTMLElement>('h2');
  if (target?.tagName === 'H2') target.tabIndex = -1;
  target?.focus();
  return target;
}
