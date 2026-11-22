// `pnpm validate` runs this file: it checks apps/site/portfolio.config.json and lists each problem with its path.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { renderIssues } from '@portfolioforge/engine';
import { parseConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';

const CONFIG_FILE = resolve(import.meta.dirname, '../../apps/site/portfolio.config.json');

it('apps/site/portfolio.config.json is valid', () => {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
  } catch (error) {
    throw new Error(`The file is not valid JSON: ${(error as Error).message}`);
  }
  const result = parseConfig(raw);
  const issues = result.ok ? renderIssues(result.config, registry) : result.issues;
  // One line per problem, so the output reads like a list of fixes.
  expect(issues.map((i) => `${i.path}: ${i.message}`)).toEqual([]);
});

it('the CV file named by site.cv exists', () => {
  const config = JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) as { site?: { cv?: { path?: string } } };
  const cv = config.site?.cv?.path;
  if (cv)
    expect(existsSync(resolve(CONFIG_FILE, '../public', cv)), `site.cv.path: no file apps/site/public/${cv}`).toBe(
      true
    );
});

// The builder never writes an SVG upload, but a hand-written config may name one. Opened at its own address, an SVG
// runs its script on the site's domain. shortcut: a text check, not a sanitiser; odd encodings can pass it.
const SVG_SCRIPT = /<script|<foreignObject|<[^>]*\son[a-z]+\s*=|javascript:/i;

it('the SVG check finds script', () => {
  expect(SVG_SCRIPT.test('<svg><circle r="1"/></svg>')).toBe(false);
  expect(SVG_SCRIPT.test('<svg><text>one = 1</text></svg>')).toBe(false);
  for (const bad of [
    '<svg><script>x()</script></svg>',
    '<svg onload="x()"/>',
    '<svg><a href="javascript:x()"/></svg>',
    '<svg><foreignObject/></svg>'
  ])
    expect(SVG_SCRIPT.test(bad), bad).toBe(true);
});

it('no SVG upload the config names holds script', () => {
  const config = JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) as { assets?: Record<string, { path?: string }> };
  for (const [id, asset] of Object.entries(config.assets ?? {})) {
    const file = asset.path && resolve(CONFIG_FILE, '../public', asset.path);
    if (!file?.toLowerCase().endsWith('.svg') || !existsSync(file)) continue;
    expect(
      SVG_SCRIPT.test(readFileSync(file, 'utf8')),
      `assets.${id}: ${asset.path} holds script, event handlers or javascript: links; remove them or use a PNG`
    ).toBe(false);
  }
});
