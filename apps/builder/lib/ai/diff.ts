export type Change = { path: string; before: string; after: string };

const leaves = (v: unknown, path: string, into: Map<string, string>) => {
  if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(v))
      leaves(x, Array.isArray(v) ? `${path}[${k}]` : path ? `${path}.${k}` : k, into);
  else if (v !== undefined) into.set(path, String(v));
};

/** Every value that differs between two JSON values, by path, for the diff a proposal shows. */
export function changes(before: unknown, after: unknown): Change[] {
  const a = new Map<string, string>();
  const b = new Map<string, string>();
  leaves(before, '', a);
  leaves(after, '', b);
  return [...new Set([...a.keys(), ...b.keys()])]
    .filter((p) => a.get(p) !== b.get(p))
    .map((path) => ({ path, before: a.get(path) ?? '', after: b.get(path) ?? '' }));
}

type WithSections = { sections: { id: string; kind: string; title?: string }[] };

/**
 * The changes between two configs, with sections matched by `id`, not by place: a section taken out shows as
 * one removal (`after` is empty), a new one as one addition, and a new order as one `sections` line.
 */
export function configChanges<C extends WithSections>(before: C, after: C): Change[] {
  const out = changes({ ...before, sections: undefined }, { ...after, sections: undefined });
  const [a, b] = [before.sections, after.sections];
  const name = (s: WithSections['sections'][number]) => (s.title ? `${s.title} (${s.kind})` : s.kind);
  const kept = (from: typeof a, other: typeof a) =>
    from.filter((s) => other.some((o) => o.id === s.id)).map((s) => s.id);
  if (kept(a, b).join() !== kept(b, a).join())
    out.push({ path: 'sections', before: a.map((s) => s.id).join(', '), after: b.map((s) => s.id).join(', ') });
  for (const s of a) {
    const now = b.find((o) => o.id === s.id);
    if (!now) out.push({ path: `sections.${s.id}`, before: name(s), after: '' });
    else for (const c of changes(s, now)) out.push({ ...c, path: `sections.${s.id}.${c.path}` });
  }
  for (const s of b)
    if (!a.some((o) => o.id === s.id)) out.push({ path: `sections.${s.id}`, before: '', after: name(s) });
  return out;
}
