import { z } from 'zod';

/** The part of JSON Schema the form reads. zod writes it with z.toJSONSchema. */
export type Json = {
  type?: string;
  properties?: Record<string, Json>;
  required?: string[];
  items?: Json;
  enum?: string[];
  pattern?: string;
  maxLength?: number;
  maxItems?: number;
  minItems?: number;
  minimum?: number;
  description?: string;
  /** What an unset optional field means (a boolean that is on unless false). */
  default?: unknown;
};

const cache = new WeakMap<z.ZodType, Json>();
/** One form per schema: every field, list and limit comes from the zod schema itself. */
export function toJson(schema: z.ZodType): Json {
  let json = cache.get(schema);
  if (!json) cache.set(schema, (json = z.toJSONSchema(schema, { unrepresentable: 'any', io: 'input' }) as Json));
  return json;
}
