import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { registry } from '@portfolioforge/sections';
import { toJson, type Json } from '../json-schema';
import { CvFill } from './cv';
import { dropNulls, outputSchema } from './schema';
import { scopes } from './scopes';
import { skills } from './skills';

const keywords = (schema: unknown, into = new Set<string>()) => {
  if (Array.isArray(schema)) schema.forEach((s) => keywords(s, into));
  else if (schema && typeof schema === 'object')
    for (const [k, v] of Object.entries(schema)) {
      into.add(k);
      // Property names are not keywords.
      if (k === 'properties') Object.values(v as object).forEach((p) => keywords(p, into));
      else keywords(v, into);
    }
  return into;
};
const optionals = (j: Json): number =>
  (j.items ? optionals(j.items) : 0) +
  Object.entries(j.properties ?? {}).reduce((n, [k, p]) => n + (j.required?.includes(k) ? 0 : 1) + optionals(p), 0);

/** The files of a registry folder that hold an entry. */
const entries = (folder: string) =>
  readdirSync(path.join(import.meta.dirname, folder))
    .filter((f) => !/^(index|types)\.ts$|\.test\.ts$/.test(f))
    .map((f) => f.replace(/\.ts$/, ''))
    .sort();

const ALLOWED = ['type', 'properties', 'required', 'items', 'enum', 'const', 'additionalProperties', 'anyOf'];

describe('outputSchema', () => {
  const all: [string, Json][] = [
    ['cv', toJson(CvFill)],
    ...Object.values(registry).map((d): [string, Json] => [d.kind, toJson(d.schema)])
  ];

  it.each(all)('%s: only keywords both providers take, and within their limits', (_name, json) => {
    for (const nullable of [false, true])
      expect([...keywords(outputSchema(json, nullable))].filter((k) => !ALLOWED.includes(k))).toEqual([]);
    // Anthropic: at most 24 optional fields, or 16 unions, in one schema.
    expect(optionals(json)).toBeLessThanOrEqual(16);
  });

  it('OpenAI form: every field required, the optional ones nullable; dropNulls undoes it', () => {
    const strict = outputSchema(toJson(registry.experience!.schema), true) as {
      properties: { items: { items: { required: string[]; properties: Record<string, unknown> } } };
    };
    const item = strict.properties.items.items;
    expect(item.required).toEqual(Object.keys(item.properties));
    expect(item.properties.href).toEqual({ anyOf: [{ type: 'string' }, { type: 'null' }] });
    expect(dropNulls({ a: null, b: [{ c: null, d: 1 }] })).toEqual({ b: [{ d: 1 }] });
  });
});

describe('the scope registry', () => {
  const hero = demoConfig.sections.find((s) => s.kind === 'hero')!;
  const target = { sectionId: hero.id };

  it('lists one entry per file, under its own id', () => {
    expect(Object.keys(scopes).sort()).toEqual(entries('scopes'));
    for (const [id, scope] of Object.entries(scopes)) {
      expect(scope.id).toBe(id);
      expect(scope.label).toBeTruthy();
    }
  });

  it.each(Object.values(scopes))(
    '$id: reads a value that fits its schema, and writes inside its root only',
    (scope) => {
      const value = scope.read(demoConfig, target);
      expect(scope.schema(demoConfig, target)!.safeParse(value).success).toBe(true);
      const next = scope.write(demoConfig, target, value);
      expect(next).toEqual(demoConfig);
      for (const k of Object.keys(demoConfig) as (keyof typeof demoConfig)[])
        if (k !== scope.root) expect(next[k]).toBe(demoConfig[k]);
    }
  );

  it.each(Object.values(scopes))('$id: its schema has only keywords the providers take', (scope) => {
    const json = toJson(scope.schema(demoConfig, target)!);
    for (const nullable of [false, true])
      expect([...keywords(outputSchema(json, nullable))].filter((k) => !ALLOWED.includes(k))).toEqual([]);
    // Anthropic: at most 24 optional fields in one schema.
    expect(optionals(json)).toBeLessThanOrEqual(24);
  });

  it('the section scope has no schema for a section that is gone', () => {
    expect(scopes.section.schema(demoConfig, { sectionId: 'gone' })).toBeNull();
    expect(scopes.section.schema(demoConfig, {})).toBeNull();
  });
});

describe('the skill registry', () => {
  it('lists one entry per file', () => {
    expect(skills.map((s) => s.id).sort()).toEqual(entries('skills'));
  });
});
