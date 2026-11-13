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
