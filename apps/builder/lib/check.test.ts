import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { check, pruneAssets } from './check';

const meta = (name: string) => ({
  path: `uploads/${name}.webp`,
  width: 10,
  height: 10,
  alt: 'A picture',
  decorative: false,
  bytes: 1
});

describe('pruneAssets', () => {
  it('keeps the pictures the page uses and drops the rest', () => {
    const c = structuredClone(demoConfig);
    c.assets = { used: meta('used'), icon: meta('icon'), loose: meta('loose') };
    c.profile.avatar = { asset: 'used' };
    c.site.favicon = { asset: 'icon' };
    expect(Object.keys(pruneAssets(c).assets).sort()).toEqual(['icon', 'used']);
  });

  it('returns the same object when nothing is unused', () => {
    expect(pruneAssets(demoConfig)).toBe(demoConfig);
  });
});

describe('check', () => {
  it('accepts the demo and names the path of a problem', () => {
    expect(check(demoConfig).config).not.toBeNull();
    const bad = structuredClone(demoConfig);
    bad.look.fonts = 'comic';
    expect(check(bad).issues.map((i) => i.path)).toContain('look.fonts');
  });

  it('drops an unused upload only when it has a problem, so one that passes stays offered', () => {
    const c = structuredClone(demoConfig);
    c.assets = { loose: meta('loose') };
    expect(Object.keys(check(c).config!.assets)).toEqual(['loose']);
    c.assets = { loose: { ...meta('loose'), alt: '' } };
    expect(check(c)).toMatchObject({ issues: [] });
    expect(check(c).config!.assets).toEqual({});
  });
});
