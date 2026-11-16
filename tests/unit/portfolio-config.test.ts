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
