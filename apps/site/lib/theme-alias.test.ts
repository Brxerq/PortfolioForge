import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { THEME_IDS } from '@portfolioforge/schema';
import * as stub from './no-theme';
import { OTHER_THEMES, unusedThemeAlias } from './theme-alias';

const PACKAGES = path.resolve(__dirname, '..', '..', '..', 'packages');
const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : sources(p);
    return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [p] : [];
  });
const files = ['themes', 'sections'].flatMap((pkg) => sources(path.join(PACKAGES, pkg, 'src')));

describe('unused theme alias (site production build)', () => {
  it('keeps look.theme and every visitor theme, and stubs the rest', () => {
    const alias = unusedThemeAlias({ theme: 'forge', visitorThemes: ['studio'] });
    const stubbed = (id: string) => Object.keys(alias).some((k) => k.includes(`/${id}`));
    expect(OTHER_THEMES.filter(stubbed)).toEqual(['terminal', 'paper']);
    expect(alias['./terminal/theme']).toBe('./lib/no-theme.ts');
    expect(alias['./paper']).toBe('./lib/no-theme.ts');
    expect(alias['@portfolioforge/themes/paper.css']).toBe('./lib/empty.css');
    expect(Object.keys(unusedThemeAlias({ theme: 'classic', visitorThemes: OTHER_THEMES }))).toEqual([]);
    // No look: Classic only.
    expect(Object.keys(unusedThemeAlias({}))).toHaveLength(OTHER_THEMES.length * 3);
  });

  it('covers every built theme but Classic', () => {
    expect([...OTHER_THEMES].sort()).toEqual(THEME_IDS.filter((id) => id !== 'classic').sort());
  });

  it('each relative key is one import in the packages, of a file that exists, and the stub has its names', () => {
    for (const [key, target] of Object.entries(unusedThemeAlias({}))) {
      if (!key.startsWith('./')) continue;
      const pattern = new RegExp(`from '${key.replace(/[./]/g, '\\$&')}';`);
      const importers = files.filter((f) => pattern.test(readFileSync(f, 'utf8')));
      expect(importers, key).toHaveLength(1);
      const base = path.resolve(path.dirname(importers[0]!), key);
      expect([`${base}.ts`, path.join(base, 'index.ts')].some(existsSync), key).toBe(true);
      expect(target).toBe('./lib/no-theme.ts');
      const names = [
        ...readFileSync(importers[0]!, 'utf8').matchAll(new RegExp(`import \\{([^}]+)\\} ${pattern.source}`, 'g'))
      ]
        .flatMap((m) => m[1]!.split(','))
        .map((n) => n.trim().split(/\s+as\s+/)[0]!);
      expect(names.length, key).toBeGreaterThan(0);
      for (const name of names) expect(stub, `${key}: ${name}`).toHaveProperty(name);
    }
  });
});
