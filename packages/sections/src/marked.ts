import { z } from 'zod';
import { MARKS } from '@portfolioforge/schema';

/**
 * `value` with `change` applied to every text the schema describes with `MARKS` (the text that takes **bold**,
 * *italic* and ==accent colour==). Everything else is returned as it is.
 */
export function mapMarked(schema: z.ZodType, value: unknown, change: (text: string) => string): unknown {
  if (schema instanceof z.ZodOptional) return mapMarked(schema.unwrap() as z.ZodType, value, change);
  if (typeof value === 'string') return schema.description === MARKS ? change(value) : value;
  if (schema instanceof z.ZodArray && Array.isArray(value))
    return value.map((v) => mapMarked(schema.element as z.ZodType, v, change));
  if (schema instanceof z.ZodObject && value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => {
        const field = (schema.shape as Record<string, z.ZodType>)[k];
        return [k, field ? mapMarked(field, v, change) : v];
      })
    );
  return value;
}
