import type { PortfolioConfig, Profile, SectionInstance } from '@portfolioforge/schema';

export const HISTORY_LIMIT = 50;
/** Edits to the same field closer together than this become one undo step (typing a word). */
export const MERGE_MS = 1000;

export type History = {
  config: PortfolioConfig;
  past: PortfolioConfig[];
  future: PortfolioConfig[];
  lastKey?: string;
  lastAt?: number;
};

export const start = (config: PortfolioConfig): History => ({ config, past: [], future: [] });

/** Applies a change. `key` names the field, so fast repeated edits to it merge into one step. */
export function edit(h: History, key: string, next: PortfolioConfig, now: number): History {
  // A click on the choice that is already picked makes an equal copy: no Undo step for it.
  if (next === h.config || JSON.stringify(next) === JSON.stringify(h.config)) return h;
  const merge = key === h.lastKey && h.lastAt !== undefined && now - h.lastAt < MERGE_MS;
  return {
    config: next,
    past: merge ? h.past : [...h.past, h.config].slice(-HISTORY_LIMIT),
    future: [],
    lastKey: key,
    lastAt: now
  };
}

export function undo(h: History): History {
  const prev = h.past.at(-1);
  return prev ? { config: prev, past: h.past.slice(0, -1), future: [h.config, ...h.future] } : h;
}

export function redo(h: History): History {
  const next = h.future[0];
  return next ? { config: next, past: [...h.past, h.config], future: h.future.slice(1) } : h;
}

// Config changes. Each returns a new config and leaves the old one untouched.

export const setProfile = (c: PortfolioConfig, patch: Partial<Profile>): PortfolioConfig => ({
  ...c,
  profile: { ...c.profile, ...patch }
});

export const updateSection = (c: PortfolioConfig, id: string, patch: Partial<SectionInstance>): PortfolioConfig => ({
  ...c,
  sections: c.sections.map((s) => (s.id === id ? { ...s, ...patch } : s))
});

/** Adds a section at the end. Its id is the kind, made unique with a number. */
export function addSection(
  c: PortfolioConfig,
  section: Pick<PortfolioConfig['sections'][number], 'kind' | 'variant' | 'content'>
): { config: PortfolioConfig; id: string } {
  const taken = new Set(c.sections.map((s) => s.id));
  let id: string = section.kind;
  for (let n = 2; taken.has(id); n++) id = `${section.kind}-${n}`;
  return { config: { ...c, sections: [...c.sections, { ...section, id, enabled: true }] }, id };
}

/** Copies a section to just below the original, under a new id. The copy is shown even if the original is hidden. */
export function duplicateSection(c: PortfolioConfig, id: string): { config: PortfolioConfig; id: string } {
  const at = c.sections.findIndex((s) => s.id === id);
  if (at < 0) return { config: c, id };
  const added = addSection(c, c.sections[at]!);
  return { config: moveSection(added.config, added.id, at + 1 - c.sections.length), id: added.id };
}

export const removeSection = (c: PortfolioConfig, id: string): PortfolioConfig => ({
  ...c,
  sections: c.sections.filter((s) => s.id !== id)
});

/** Moves a section `by` places (negative is up); the others close the gap. */
export function moveSection(c: PortfolioConfig, id: string, by: number): PortfolioConfig {
  const from = c.sections.findIndex((s) => s.id === id);
  const to = from + by;
  if (from < 0 || by === 0 || to < 0 || to >= c.sections.length) return c;
  const sections = [...c.sections];
  sections.splice(to, 0, ...sections.splice(from, 1));
  return { ...c, sections };
}
