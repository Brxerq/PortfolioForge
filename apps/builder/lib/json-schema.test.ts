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
});
