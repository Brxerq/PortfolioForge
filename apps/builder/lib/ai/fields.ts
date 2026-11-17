import { BUILTIN_GROUPS } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';

/** The JSON Schema keys the field list reads; zod writes more than `Json` in json-schema.ts names. */
type S = {
  type?: string | string[];
  properties?: Record<string, S>;
  required?: string[];
  items?: S;
  enum?: unknown[];
  const?: unknown;
  anyOf?: S[];
  oneOf?: S[];
  pattern?: string;
  format?: string;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  minimum?: number;
  maximum?: number;
  description?: string;
};

const range = (min: number | undefined, max: number | undefined, unit: string) =>
  min && max !== undefined
    ? `${min}-${max} ${unit}`
    : max !== undefined
      ? `at most ${max} ${unit}`
      : min
        ? `at least ${min} ${unit}`
        : '';

/** One value's kind and limits in words. */
function kind(s: S): string {
  const alt = s.anyOf ?? s.oneOf;
  if (alt) return alt.map(kind).join(', or ');
  if (s.enum) return `one of ${s.enum.map((v) => JSON.stringify(v)).join(' | ')}`;
  if (s.const !== undefined) return JSON.stringify(s.const);
  if (s.type === 'string')
    return [
      'text',
      range(s.minLength, s.maxLength, 'characters'),
      s.format && `format ${s.format}`,
      s.pattern && `pattern ${s.pattern}`
    ]
      .filter(Boolean)
      .join(', ');
  if (s.type === 'number' || s.type === 'integer')
    return [
      s.type === 'integer' ? 'whole number' : 'number',
      s.minimum !== undefined && `from ${s.minimum}`,
      s.maximum !== undefined && `to ${s.maximum}`
    ]
      .filter(Boolean)
      .join(' ');
  if (s.type === 'boolean') return 'true or false';
  if (s.type === 'array')
    return [
      s.items && !s.items.properties ? `list of ${kind(s.items)}` : 'list',
      range(s.minItems, s.maxItems, 'items')
    ]
      .filter(Boolean)
      .join('; ');
  if (s.properties) return 'object';
  return 'any value';
}

/**
 * The schema as a short list of fields with their limits and allowed values, one line each: providers with a
 * structured output mode drop lengths and patterns from the schema, so this is where the model sees them.
 */
export function fieldList(json: unknown): string {
  const out: string[] = [];
  const walk = (s: S, path: string, optional: boolean) => {
    if (path)
      out.push(
        `- ${path}: ${kind(s)}${optional ? ' (optional)' : ''}${[s.description, s.items?.description].map((d) => (d ? `. ${d}` : '')).join('')}`
      );
    if (s.properties)
      for (const [k, v] of Object.entries(s.properties))
        walk(v, path ? `${path}.${k}` : k, !(s.required ?? []).includes(k));
    else if (s.items?.properties) walk({ ...s.items, description: undefined }, `${path}[]`, false);
    // An object in a union (a custom palette) lists its own fields.
    else for (const a of s.anyOf ?? []) if (a.properties) walk({ ...a, description: undefined }, path, false);
  };
  walk(json as S, '', false);
  // The line for `x[]` itself says only "object": its fields follow.
  return out.filter((l) => !/\[\]: object$/.test(l)).join('\n');
}

/** Whether a schema has a picture field (`{ asset }`) anywhere. */
const hasPicture = (json: unknown) => JSON.stringify(json).includes('"asset"');

/** The pictures a picture field (`asset`) may use, when the schema has one. */
export function pictureChoices(json: unknown, config: PortfolioConfig): string {
  if (!hasPicture(json)) return '';
  const uploads = Object.keys(config.assets);
  return [
    'A picture is { "asset": "<id>" }. Keep the pictures the content has. A new one must be one of these:',
    ...BUILTIN_GROUPS.map((g) => `- ${g.label}: ${g.ids.map((id) => `builtin:${id}`).join(', ')}`),
    uploads.length ? `- Uploaded: ${uploads.join(', ')}` : '- Uploaded: none'
  ].join('\n');
}
