import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { setProfile } from '../history';
import { skills } from '../ai/skills';
import { checks, suggestions } from './index';

describe('the check registry', () => {
  it('lists one entry per file in checks/, with unique ids and a category', () => {
    const files = readdirSync(path.join(import.meta.dirname, 'checks'))
      .filter((f) => !/\.test\.ts$/.test(f))
      .map((f) => f.replace(/\.ts$/, ''));
    expect(checks.map((c) => c.id).sort()).toEqual(files.sort());
    for (const c of checks) expect(['content', 'seo', 'accessibility', 'design']).toContain(c.category);
  });

  it('the example check finds an empty bio and nothing in the demo', () => {
    expect(suggestions(demoConfig)).toEqual([]);
    expect(suggestions(setProfile(demoConfig, { bio: [' '] }))).toEqual([
      {
        id: 'bio-empty',
        message: 'Add a short bio to your profile.',
        weight: 3,
        path: 'profile.bio',
        check: 'bio',
        category: 'content'
      }
    ]);
  });

  it('a suggestion that names a skill names one that exists', () => {
    const broken = setProfile(demoConfig, { bio: [] });
    for (const s of suggestions(broken)) if (s.skill) expect(skills.map((k) => k.id)).toContain(s.skill);
  });
});
