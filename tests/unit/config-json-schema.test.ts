import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SECTION_KINDS, STYLE_OPTIONS } from '@portfolioforge/schema';
import { CONFIG_SCHEMA_FILE, configJsonSchema } from '../../scripts/config-schema';

describe('packages/schema/portfolio.config.schema.json', () => {
  it('is up to date (run `pnpm gen:schema`)', () => {
    // A Windows checkout may have CRLF line ends.
    expect(readFileSync(CONFIG_SCHEMA_FILE, 'utf8').replace(/\r\n/g, '\n')).toBe(configJsonSchema());
  });

  it('lists every section kind with its variants and content, and every style option', () => {
    const schema = JSON.parse(configJsonSchema());
    const rules = schema.properties.sections.items.allOf as {
      if: { properties: { kind: { const: string } } };
      then: { properties: { variant: { enum: string[] }; content: { type: string } } };
    }[];
    expect(rules.map((r) => r.if.properties.kind.const).sort()).toEqual([...SECTION_KINDS].sort());
    for (const r of rules) {
      expect(r.then.properties.variant.enum.length).toBeGreaterThan(0);
      expect(r.then.properties.content.type).toBe('object');
    }
    expect(schema.properties.look.properties.style.properties.card.enum).toEqual([...STYLE_OPTIONS.card]);
  });
});
