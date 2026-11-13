// Builds the JSON Schema for portfolio.config.json: the config schema plus, per section kind, its variants and
// content schema. Editors and agents can read it; `pnpm validate` stays the judge (some checks, like real dates
// and picture references, cannot be written in JSON Schema).
import { resolve } from 'node:path';
import { PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';

export const CONFIG_SCHEMA_FILE = resolve(import.meta.dirname, '../packages/schema/portfolio.config.schema.json');

const json = (schema: Pick<typeof PortfolioConfig, 'toJSONSchema'>) =>
  schema.toJSONSchema({ unrepresentable: 'any', io: 'input' }) as Record<string, unknown>;

export function configJsonSchema(): string {
  const root = json(PortfolioConfig) as {
    properties: { sections: { items: Record<string, unknown> } };
  };
  root.properties.sections.items.allOf = Object.values(registry).map((def) => {
    const content = json(def.schema);
    delete content.$schema;
    return {
      if: { properties: { kind: { const: def.kind } } },
      then: { properties: { variant: { enum: Object.keys(def.variants) }, content } }
    };
  });
  const { $schema, ...rest } = root as typeof root & { $schema: string };
  return JSON.stringify({ $schema, title: 'PortfolioForge config', ...rest }, null, 2) + '\n';
}
