// The demo config must be in canonical form, so export -> import -> export gives the same bytes.
// Fix with `pnpm format:config`.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { parseConfig, serializeConfig } from '@portfolioforge/schema';

it('apps/site/portfolio.config.json is in canonical form', () => {
  const file = resolve(import.meta.dirname, '../../apps/site/portfolio.config.json');
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const result = parseConfig(JSON.parse(text));
  if (!result.ok) return; // portfolio-config.test.ts reports why.
  expect(serializeConfig(result.config)).toBe(text);
});
