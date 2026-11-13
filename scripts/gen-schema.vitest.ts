// `pnpm gen:schema`: writes packages/schema/portfolio.config.schema.json. Runs under Vitest only because the
// schema is TypeScript. tests/unit/config-json-schema.test.ts fails when the file is out of date.
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CONFIG_SCHEMA_FILE, configJsonSchema } from './config-schema';

it('writes portfolio.config.schema.json', () => {
  writeFileSync(CONFIG_SCHEMA_FILE, configJsonSchema());
  expect(true).toBe(true);
});
