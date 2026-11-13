import type { Json } from '../json-schema';

const KEEP = new Set(['type', 'properties', 'required', 'items', 'enum', 'const', 'additionalProperties']);

/**
 * The schema in the form both providers' structured output takes: closed objects and no length, size,
 * number or pattern rules (Anthropic refuses them). With `nullable`, a field that may be left out becomes
 * required and may be null instead (OpenAI's strict mode); `dropNulls` undoes that on the reply.
 * The reply is always checked again with the real zod schema.
 */
export function outputSchema(json: Json, nullable: boolean): Record<string, unknown> {
  const out: Record<string, unknown> = Object.fromEntries(Object.entries(json).filter(([k]) => KEEP.has(k)));
  if (json.items) out.items = outputSchema(json.items, nullable);
  if (json.properties) {
    const required = new Set(json.required ?? []);
    out.properties = Object.fromEntries(
      Object.entries(json.properties).map(([k, v]) => {
        const s = outputSchema(v, nullable);
        return [k, nullable && !required.has(k) ? { anyOf: [s, { type: 'null' }] } : s];
      })
    );
    out.required = nullable ? Object.keys(json.properties) : [...required];
    out.additionalProperties = false;
  }
  return out;
}

/** Removes `null` fields, which stand for "left out". */
export function dropNulls(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(dropNulls);
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.entries(v)
        .filter(([, x]) => x !== null)
        .map(([k, x]) => [k, dropNulls(x)])
    );
  return v;
}
