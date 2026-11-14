import { describe, expect, it } from 'vitest';
import { registry } from '@portfolioforge/sections';
import { toJson, type Json } from './json-schema';
import { hintFor, labelFor, pathLabel } from './labels';

function fields(s: Json | undefined, key = '', out: [string, Json][] = []): [string, Json][] {
  if (!s) return out;
  if (key) out.push([key, s]);
  for (const [k, v] of Object.entries(s.properties ?? {})) fields(v, k, out);
  fields(s.items, '', out);
  return out;
}
const all = Object.values(registry).flatMap((def) => fields(toJson(def.schema)));

describe('builder labels', () => {
  it('turns a key into words', () => {
    expect(labelFor('showEmail')).toBe('Show email');
  });

  it('names a changed path by its last key, counting from 1', () => {
    expect(pathLabel('profile.headline')).toBe('Headline');
    expect(pathLabel('sections[2].content.tags[0]')).toBe('Tags 1');
    expect(pathLabel('site.ogImage.asset')).toBe('Asset');
    expect(pathLabel('')).toBe('');
  });

  it('gives short or code-like keys a real name', () => {
    for (const key of ['id', 'seed', 'home', 'open', 'side', 'current', 'kind', 'meta', 'page'])
      expect(labelFor(key), key).not.toBe(key.charAt(0).toUpperCase() + key.slice(1));
  });

  it('shows the format of every field that has one', () => {
    // Pictures have their own picker, not a text box.
    const typed = all.filter(([key, s]) => s.pattern && key !== 'asset');
    expect(typed.length).toBeGreaterThan(0);
    for (const [key, s] of typed) expect(hintFor(key, s), `${key} ${s.pattern}`).toBeTruthy();
  });

  it('says a Writing date can be a month alone', () => {
    const date = all.find(([key, s]) => key === 'date' && s.pattern);
    expect(date && hintFor(...date)).toBe('Like 2026-01-31 or 2026-01');
  });
});
