import { describe, expect, it } from 'vitest';
import { PortfolioConfig, Profile, Site, SOCIAL_KINDS, type SocialKind } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { MESSAGES } from './i18n';
import { toJson, type Json } from './json-schema';
import { hasLabel, hintFor, labelFor, pathLabel } from './labels';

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
    expect(hasLabel('sections.projects.content.items.paper-trail.title')).toBe(true);
    expect(hasLabel('sections.projects.content.items.paper-trail')).toBe(false);
    // A section whose id is also a key with a label (the game "runner") is still named by its id.
    expect(hasLabel('sections.runner', ['sections', { id: 'runner' }])).toBe(false);
    expect(hasLabel('sections.runner')).toBe(true);
    expect(hasLabel('sections.runner.title', ['sections', { id: 'runner' }, 'title'])).toBe(true);
  });

  it('gives short or code-like keys a real name', () => {
    for (const key of ['id', 'seed', 'home', 'open', 'side', 'current', 'kind', 'meta', 'page'])
      expect(labelFor(key), key).not.toBe(key.charAt(0).toUpperCase() + key.slice(1));
  });

  it('names every config key and form choice in every language, so no label falls back to English words', () => {
    const keys = new Set<string>();
    // Every node of the schema: properties, items, anyOf and $defs alike.
    const walk = (s: unknown, choices: boolean): void => {
      if (!s || typeof s !== 'object') return;
      const { properties, enum: options } = s as Json;
      for (const k of Object.keys(properties ?? {})) if (k !== 'id') keys.add(k);
      // Social kinds show the names the site shows (schema-form.tsx `optionText`).
      if (choices) for (const e of options ?? []) if (!SOCIAL_KINDS.includes(e as SocialKind)) keys.add(e);
      for (const v of Object.values(s)) walk(v, choices);
    };
    // Design choices have their own names (design-form.tsx); form choices go through labelFor.
    walk(toJson(PortfolioConfig), false);
    for (const z of [Profile, Site, ...Object.values(registry).map((d) => d.schema)]) walk(toJson(z), true);
    expect(keys.size).toBeGreaterThan(100);
    for (const [lang, m] of Object.entries(MESSAGES)) {
      expect([lang, [...keys].filter((k) => !m.labels[k])]).toEqual([lang, []]);
      expect([lang, Object.keys(MESSAGES.en.labels).filter((k) => !m.labels[k])]).toEqual([lang, []]);
    }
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
