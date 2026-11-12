// `pnpm format:config`: rewrites apps/site/portfolio.config.json in canonical form (schema key order,
// 2-space indent). Runs under Vitest only because the schema is TypeScript; it changes nothing if invalid.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { parseConfig, serializeConfig } from '@portfolioforge/schema';

it('formats portfolio.config.json', () => {
  const file = resolve(import.meta.dirname, '../apps/site/portfolio.config.json');
  const result = parseConfig(JSON.parse(readFileSync(file, 'utf8')));
  if (!result.ok) throw new Error('The config is not valid. Run `pnpm validate` to see why.');
  writeFileSync(file, serializeConfig(result.config));
  expect(true).toBe(true);
});
