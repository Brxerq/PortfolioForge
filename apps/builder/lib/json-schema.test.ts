import { describe, expect, it } from 'vitest';
import { Profile } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { toJson, type Json } from './json-schema';

const SHOWN = new Set(['boolean', 'number', 'integer', 'string', 'array', 'object']);

/** Paths the generic form cannot show, so the user could not edit them. */
function hidden(s: Json, path: string): string[] {
  if (!s.enum && !SHOWN.has(s.type ?? '')) return [path];
  if (s.type === 'array' && s.items) return hidden(s.items, `${path}[]`);
  if (s.type !== 'object') return [];
  return Object.entries(s.properties ?? {})
    .filter(([k]) => k !== 'id')
    .flatMap(([k, v]) => hidden(v, path ? `${path}.${k}` : k));
}

describe('generic edit form', () => {
  it('shows every profile field', () => {
    expect(hidden(toJson(Profile), '')).toEqual([]);
  });

  for (const [kind, def] of Object.entries(registry)) {
    if (def.editor) continue;
    it(`shows every ${kind} field`, () => {
      expect(hidden(toJson(def.schema), '')).toEqual([]);
    });
  }

  it("gives the hero editor its schema's limits (components/hero-editor.tsx)", () => {
    const { ctas, games } = toJson(registry.hero!.schema).properties!;
    expect(ctas?.maxItems).toBe(2);
    expect(ctas?.items?.properties?.label?.maxLength).toBe(40);
    expect(games?.maxItems).toBe(4);
  });
});
