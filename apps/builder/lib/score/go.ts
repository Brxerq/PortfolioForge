import type { PortfolioConfig } from '@portfolioforge/schema';
import { messagesNow, type Messages } from '../i18n';
import { labelFor } from '../labels';

/** The builder step that holds a config path. */
export type StepFor = { step: 'profile' } | { step: 'site' } | { step: 'design' } | { step: 'section'; id: string };

/** Section fields drawn above the content form (builder.tsx), by the message key of their label there. */
const SECTION_FIELDS: Record<string, keyof Messages['section']> = { variant: 'layout', title: 'title' };

/**
 * The step that holds `path`, and the path inside that step's form: `sections[2].content.items[0].link` -> `items[0].link`.
 * A section field above the content starts with `@` and its key: `sections[2].variant` -> `@variant`. Null for a
 * path no step shows (an `assets.*` entry, the whole file).
 */
export function stepFor(config: PortfolioConfig, path: string): { at: StepFor; field: string } | null {
  path = path.replace(/\.asset$/, '');
  const section = /^sections\[(\d+)\](.*)$/.exec(path);
  if (section) {
    const id = config.sections[Number(section[1])]?.id;
    if (!id) return null;
    const rest = section[2]!.replace(/^\./, '');
    return { at: { step: 'section', id }, field: SECTION_FIELDS[rest] ? `@${rest}` : rest.replace(/^content\.?/, '') };
  }
  const [head, ...rest] = path.split('.');
  if (head === 'profile' || head === 'site') return { at: { step: head }, field: rest.join('.') };
  if (head === 'look' || head === 'decor' || head === 'chrome') return { at: { step: 'design' }, field: '' };
  return null;
}

/** The first label in `scope` whose own text (before any marker) is `text`. */
const labelIn = (scope: ParentNode, text: string) =>
  [...scope.querySelectorAll('label')].find((l) => l.childNodes[0]?.textContent?.trim() === text);

const controlOf = (label: HTMLLabelElement | undefined) =>
  label
    ? (label.htmlFor && document.getElementById(label.htmlFor)) ||
      label.querySelector<HTMLElement>('input, select, textarea')
    : null;

const legendOf = (f: HTMLFieldSetElement) => f.querySelector(':scope > legend')?.textContent?.trim();
const groupIn = (scope: ParentNode, legend: string) =>
  [...scope.querySelectorAll<HTMLFieldSetElement>('fieldset.pf-group')].find((f) => legendOf(f) === legend);
/**
 * Item `n` of the list `key` that an editor of its own draws as numbered groups ("Button 2") in a
 * `data-pf-list` box: a group right inside that box whose legend ends in the number, which reads the same in
 * every language. A numbered group nested deeper ("Tag 2" inside "Button 1") is not it.
 */
const numberedIn = (scope: ParentNode, key: string, n: number) =>
  [...(scope.querySelector(`[data-pf-list='${key}']`)?.children ?? [])].find(
    (f): f is HTMLFieldSetElement =>
      f.tagName === 'FIELDSET' &&
      f.classList.contains('pf-group') &&
      !!legendOf(f as HTMLFieldSetElement)?.endsWith(` ${n}`)
  );

/**
 * The field at `field` inside the editor `root` (as `stepFor` gives it), found by its labels segment by segment,
 * opening list items on the way. Null when a segment is not drawn (yet). `m`: the text the editor is drawn in.
 */
export function findField(root: HTMLElement, field: string, m: Messages = messagesNow()): HTMLElement | null {
  if (field.startsWith('@')) {
    const key = SECTION_FIELDS[field.slice(1)];
    return key ? controlOf(labelIn(root, m.section[key])) : null;
  }
  const parts = field.match(/[^.[\]]+/g) ?? [];
  let scope: ParentNode = root;
  let target: HTMLElement | null = null;
  for (let i = 0; i < parts.length; i++) {
    const key = parts[i]!;
    const label = labelFor(key, m);
    const index = /^\d+$/.test(parts[i + 1] ?? '') ? Number(parts[++i]) : null;
    if (index !== null) {
      const list = scope.querySelector(`[role='group'][aria-label="${CSS.escape(label)}"]`);
      // An item that opens (details), or a short text drawn as a box at once (a bullet point).
      const item = list?.querySelectorAll<HTMLElement>(':scope > .pf-item')[index];
      if (item) {
        if (item instanceof HTMLDetailsElement) item.open = true;
        scope = item.querySelector('.pf-item-body') ?? item;
        target = scope.querySelector<HTMLElement>('input, select, textarea');
        continue;
      }
      // An editor of its own draws items as numbered groups ("Button 1" for the hero's buttons).
      const group = numberedIn(scope, key, index + 1);
      if (group) {
        scope = group;
        target = group.querySelector<HTMLElement>('input, select, textarea');
        continue;
      }
      // Not a list of items (comma-separated tags): the field itself, or nothing.
      return list ? null : controlOf(labelIn(scope, label));
    }
    if (i < parts.length - 1) {
      // An object: its fields sit in a group with its name.
      const group = groupIn(scope, label);
      if (!group) return null;
      scope = group;
      continue;
    }
    target =
      controlOf(labelIn(scope, label)) ??
      // A list: its first item, or its Add button.
      scope
        .querySelector(`[role='group'][aria-label="${CSS.escape(label)}"]`)
        ?.querySelector<HTMLElement>('summary, .pf-item-plain textarea, .pf-add') ??
      null;
  }
  // An uploaded picture: its alt text is what a suggestion about it asks for.
  return target?.closest('.pf-picture')?.querySelector<HTMLElement>('.pf-picture-meta input') ?? target;
}

/** About a second: a section's own editor loads on first open. */
const TRIES = 60;

/**
 * Focuses the field at `path` in the editor `root`, once it is drawn; after about a second without it, the
 * editor's heading.
 */
export function focusAt(root: HTMLElement, config: PortfolioConfig, path: string) {
  const field = stepFor(config, path)?.field ?? '';
  let tries = 0;
  const attempt = () => {
    const target = field ? findField(root, field) : null;
    if (target) return target.focus();
    if (field && ++tries < TRIES) return void requestAnimationFrame(attempt);
    const heading = root.querySelector<HTMLElement>('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  };
  attempt();
}
