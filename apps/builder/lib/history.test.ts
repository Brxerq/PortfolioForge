import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import {
  addSection,
  duplicateSection,
  edit,
  HISTORY_LIMIT,
  MERGE_MS,
  moveSection,
  redo,
  removeSection,
  setProfile,
  start,
  undo,
  updateSection
} from './history';

const named = (name: string) => setProfile(demoConfig, { name });

describe('history', () => {
  it('undoes and redoes an edit', () => {
    const h = edit(start(demoConfig), 'name', named('A'), 0);
    expect(undo(h).config).toBe(demoConfig);
    expect(redo(undo(h)).config.profile.name).toBe('A');
  });

  it('merges fast edits to the same field into one step', () => {
    let h = edit(start(demoConfig), 'name', named('A'), 0);
    h = edit(h, 'name', named('AB'), MERGE_MS - 1);
    expect(h.past).toHaveLength(1);
    h = edit(h, 'headline', setProfile(h.config, { headline: 'x' }), MERGE_MS);
    expect(h.past).toHaveLength(2);
    h = edit(h, 'headline', setProfile(h.config, { headline: 'xy' }), MERGE_MS * 3);
    expect(h.past).toHaveLength(3);
  });

  it('keeps at most 50 steps', () => {
    let h = start(demoConfig);
    for (let i = 0; i < HISTORY_LIMIT + 10; i++) h = edit(h, `k${i}`, named(`n${i}`), i);
    expect(h.past).toHaveLength(HISTORY_LIMIT);
  });

  it('an edit that changes nothing adds no step', () => {
    const h = start(demoConfig);
    expect(edit(h, 'palette', structuredClone(demoConfig), 0)).toBe(h);
  });
  it('a new edit clears redo', () => {
    const h = undo(edit(start(demoConfig), 'name', named('A'), 0));
    expect(edit(h, 'name', named('B'), 5000).future).toEqual([]);
  });
});

describe('config changes', () => {
  const two = {
    ...demoConfig,
    sections: [demoConfig.sections[0]!, { ...demoConfig.sections[0]!, id: 'second' }]
  };

  it('moves a section and stops at the ends', () => {
    expect(moveSection(two, 'second', -1).sections.map((s) => s.id)).toEqual(['second', 'hero']);
    expect(moveSection(two, 'hero', -1)).toBe(two);
    expect(moveSection(two, 'second', 1)).toBe(two);
  });

  it('adds a section with a free id, and removes it', () => {
    const kind = demoConfig.sections[0]!.kind;
    const { config, id } = addSection(demoConfig, { kind, variant: 'classic', content: {} });
    expect(id).toBe(`${kind}-2`);
    expect(config.sections.at(-1)).toMatchObject({ id, kind, enabled: true });
    expect(removeSection(config, id).sections).toEqual(demoConfig.sections);
  });

  it('duplicates a section just below it, with a free id and the same content', () => {
    const [first, second] = demoConfig.sections;
    const { config, id } = duplicateSection(demoConfig, second!.id);
    expect(id).toBe(`${second!.kind}-2`);
    expect(config.sections.map((s) => s.id).slice(0, 3)).toEqual([first!.id, second!.id, id]);
    expect(config.sections[2]).toEqual({ ...second, id, enabled: true });
    expect(config.sections).toHaveLength(demoConfig.sections.length + 1);
    expect(duplicateSection(demoConfig, 'nope').config).toBe(demoConfig);
  });

  it('moves a section several places, as a drag does', () => {
    const ids = (c: typeof demoConfig) => c.sections.map((s) => s.id);
    const first = ids(demoConfig)[0]!;
    const moved = moveSection(demoConfig, first, 3);
    expect(ids(moved).indexOf(first)).toBe(3);
    expect(ids(moved).filter((id) => id !== first)).toEqual(ids(demoConfig).slice(1));
  });

  it('updates one section only', () => {
    const next = updateSection(two, 'second', { enabled: false });
    expect(next.sections.map((s) => s.enabled)).toEqual([true, false]);
    expect(two.sections[1]!.enabled).toBe(true);
  });
});
