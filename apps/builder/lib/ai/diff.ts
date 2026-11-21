import { fill, messagesNow } from '../i18n';
/** One step down a JSON value: an object key, a list index, or the list item with this `id`. */
export type Step = string | number | { id: string };

/**
 * One change a proposal shows, and the person can untick. `value`: a value changed. `added` / `removed`: a whole
 * list item. `order`: the order of a list whose items have ids. `group` names the list items the change is in.
 */
export type Change = {
  path: string;
  before: string;
  after: string;
  kind: 'value' | 'added' | 'removed' | 'order';
  group: string;
  at: Step[];
};

type Obj = Record<string, unknown>;
const isObject = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The list's items by id when every one is an object with its own unique string `id`, else null. */
function byId(list: unknown[]): Map<string, Obj> | null {
  const map = new Map<string, Obj>();
  for (const x of list) {
    if (!isObject(x) || typeof x.id !== 'string' || map.has(x.id)) return null;
    map.set(x.id, x);
  }
  return map;
}

const isSection = (x: unknown): x is Obj & { kind: string } =>
  isObject(x) && typeof x.kind === 'string' && 'content' in x;

/** A list item in words: a section by its title and kind, others by their first name-like field. */
function itemName(x: unknown, i?: number): string {
  if (isObject(x)) {
    if (isSection(x)) return x.title ? `${x.title} (${x.kind})` : x.kind;
    for (const k of ['title', 'name', 'company', 'school', 'label', 'text', 'quote'])
      if (typeof x[k] === 'string' && x[k]) return String(x[k]).slice(0, 60);
    if (typeof x.id === 'string') return x.id;
  }
  return i === undefined ? '' : fill(messagesNow().ai.itemN, { n: i + 1 });
}

/** A value in words: a leaf as it is, a list of plain values joined, an object as its leaves. */
function text(v: unknown): string {
  if (v === undefined) return '';
  if (Array.isArray(v)) return v.map(text).join(', ');
  if (isObject(v)) return Object.values(v).map(text).filter(Boolean).join(' · ');
  return String(v);
}

const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max)}…` : s);

/**
 * Every change between two JSON values. Lists whose items carry ids (sections, jobs, projects) are matched by id:
 * a removed item is one removal, a new one one addition, a new order one `order` line. Other lists of objects
 * are matched by place, with items past the shorter end as whole additions or removals; lists of plain values
 * are one value.
 */
export function changes(before: unknown, after: unknown): Change[] {
  const out: Change[] = [];
  const walk = (a: unknown, b: unknown, path: string, at: Step[], group: string[]) => {
    if (same(a, b)) return;
    const push = (c: Omit<Change, 'group'>) => out.push({ ...c, group: group.join(' › ') });
    if (isObject(a) && isObject(b)) {
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
        walk(a[k], b[k], path ? `${path}.${k}` : k, [...at, k], group);
      return;
    }
    if (Array.isArray(a) && Array.isArray(b) && [...a, ...b].some(isObject)) {
      const [ia, ib] = [byId(a), byId(b)];
      if (ia && ib) {
        const shared = (m: Map<string, Obj>, o: Map<string, Obj>) => [...m.keys()].filter((id) => o.has(id));
        if (!same(shared(ia, ib), shared(ib, ia)))
          push({ path, before: [...ia.keys()].join(', '), after: [...ib.keys()].join(', '), kind: 'order', at });
        for (const [id, x] of ia) {
          const p = `${path}.${id}`;
          const step = [...at, { id }];
          const y = ib.get(id);
          if (!y) push({ path: p, before: isSection(x) ? itemName(x) : text(x), after: '', kind: 'removed', at: step });
          else walk(x, y, p, step, [...group, itemName(y)]);
        }
        for (const [id, y] of ib)
          if (!ia.has(id))
            push({
              path: `${path}.${id}`,
              before: '',
              // A section by its name and the start of its text (its links and emails show); any other item in full.
              after: isSection(y) ? [itemName(y), cut(text(y.content), 300)].filter(Boolean).join(': ') : text(y),
              kind: 'added',
              at: [...at, { id }]
            });
        return;
      }
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const p = `${path}[${i}]`;
        if (i >= b.length) push({ path: p, before: text(a[i]), after: '', kind: 'removed', at: [...at, i] });
        else if (i >= a.length) push({ path: p, before: '', after: text(b[i]), kind: 'added', at: [...at, i] });
        else walk(a[i], b[i], p, [...at, i], [...group, itemName(b[i], i)]);
      }
      return;
    }
    push({ path, before: text(a), after: text(b), kind: 'value', at });
  };
  walk(before, after, '', [], []);
  return out;
}

/** A change's key for its tick: its kind and where it is, by item id where the item has one. */
export const changeKey = (c: Change) => JSON.stringify([c.kind, c.at]);

/** The value at `at`, or undefined. */
function get(v: unknown, at: Step[]): unknown {
  for (const s of at) {
    if (typeof s === 'object') v = Array.isArray(v) ? v.find((x) => isObject(x) && x.id === s.id) : undefined;
    else v = (v as Obj | undefined)?.[s as never];
  }
  return v;
}

/**
 * `after` with the unticked changes taken back to how they are in `before`: the partial value Accept writes.
 * Each change is undone where it is, so the order they are undone in does not matter, except for list items
 * matched by place: those are undone from the end.
 */
export function keep<T>(before: T, after: T, skip: Change[]): T {
  const out = structuredClone(after) as unknown;
  const index = (s: Step) => (typeof s === 'number' ? s : -1);
  const ordered = [...skip].sort((x, y) => index(y.at.at(-1)!) - index(x.at.at(-1)!));
  for (const c of ordered) {
    const last = c.at.at(-1);
    if (c.kind === 'order') {
      // The kept items go back to their old order, in the places kept items have now; new items stay where they are.
      const list = get(out, c.at) as Obj[];
      const old = (get(before, c.at) as Obj[]).map((x) => x.id);
      const slots = list.map((x, i) => (old.includes(x.id) ? i : -1)).filter((i) => i >= 0);
      const sorted = slots.map((i) => list[i]!).sort((x, y) => old.indexOf(x.id) - old.indexOf(y.id));
      slots.forEach((slot, n) => (list[slot] = sorted[n]!));
      continue;
    }
    const parent = get(out, c.at.slice(0, -1));
    if (c.kind === 'value') {
      const old = get(before, c.at);
      const at = typeof last === 'object' ? -1 : last!;
      if (old === undefined) delete (parent as Obj)[at as never];
      else (parent as Obj)[at as never] = structuredClone(old) as never;
      continue;
    }
    const list = parent as unknown[];
    const where = (l: unknown[]) =>
      typeof last === 'number' ? last : l.findIndex((x) => isObject(x) && x.id === (last as { id: string }).id);
    if (c.kind === 'added') {
      const i = where(list);
      if (i >= 0) list.splice(i, 1);
    } else {
      // A removed item goes back after the nearest item before it that is still there; first if there is none.
      const was = get(before, c.at.slice(0, -1)) as unknown[];
      const i = where(was);
      if (i < 0) continue;
      let prev = typeof last === 'number' ? i : 0;
      if (typeof last !== 'number')
        for (let j = i - 1; j >= 0; j--) {
          const at = list.findIndex((x) => isObject(x) && x.id === (was[j] as Obj).id);
          if (at >= 0) {
            prev = at + 1;
            break;
          }
        }
      list.splice(prev, 0, structuredClone(was[i]));
    }
  }
  return out as T;
}
