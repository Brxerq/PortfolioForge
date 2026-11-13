'use client';
import { useId, useState } from 'react';
import { BUILTINS } from '@portfolioforge/engine';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import type { Limits } from '../lib/image';
import type { Json } from '../lib/json-schema';
import { PictureField } from './picture-field';

const LABELS: Record<string, string> = {
  href: 'Link',
  // The section's own "Layout" picker sits above; this one arranges the pictures.
  layout: 'Arrangement',
  at: 'Place',
  lat: 'Latitude',
  lon: 'Longitude',
  ctas: 'Buttons',
  flipHeadlines: 'Rotating headlines',
  timeZone: 'Time zone',
  url: 'Web address',
  ogImage: 'Social image'
};
export const labelFor = (key: string) =>
  LABELS[key] ??
  key.charAt(0).toUpperCase() +
    key
      .slice(1)
      .replace(/([A-Z])/g, ' $1')
      .toLowerCase();

const LINK_KEYS = new Set(['href', 'link', 'page']);
// Input formats must be visible before the user gets them wrong.
function hintFor(key: string, s: Json): string | undefined {
  if (LINK_KEYS.has(key)) return 'https://…, mailto:…, tel:… or #section';
  if (key === 'bio') return 'Use **bold**, *italic* and [link](https://…).';
  if (key === 'timeZone') return 'Like Europe/Berlin';
  if (key === 'url') return 'Your site address, like https://example.com. The social image needs it.';
  if (key === 'language' && s.pattern) return 'Like en or en-GB';
  if (!s.pattern) return undefined;
  if (s.pattern.includes('\\d{4}-\\d{2}-\\d{2}')) return 'Like 2026-01-31';
  if (s.pattern.includes('\\d{4}')) return 'Like 03.2024 or 2024';
  if (s.pattern.startsWith('^[a-z')) return 'Lowercase letters, numbers and dashes';
  return undefined;
}

/** A starting value that has every required field. */
export function blank(s: Json, key = ''): unknown {
  if (s.enum) return s.enum[0];
  // An empty picture would look picked in the select but fail checks.
  if (isPicture(s)) return { asset: `builtin:${Object.keys(BUILTINS)[0]}` };
  switch (s.type) {
    case 'object':
      return Object.fromEntries((s.required ?? []).map((k) => [k, blank(s.properties![k]!, k)]));
    case 'array':
      return Array.from({ length: s.minItems ?? 0 }, () => blank(s.items!));
    case 'boolean':
      return false;
    case 'number':
    case 'integer':
      return s.minimum ?? 0;
    default:
      return key === 'id' ? `item-${Date.now().toString(36)}` : '';
  }
}

type Props = {
  schema: Json;
  value: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
  /** Problems keyed by path inside this value, like `items[0].company`. */
  errors: Record<string, string>;
  path?: string;
};

/** All fields of one object. */
export function SchemaForm({ schema, value, onChange, errors, path = '' }: Props) {
  const required = new Set(schema.required ?? []);
  return (
    <>
      {/* Ids are internal links between items; blank() fills them for new items. */}
      {Object.entries(schema.properties ?? {})
        .filter(([key]) => key !== 'id')
        .map(([key, s]) => (
          <Field
            key={key}
            name={key}
            schema={s}
            required={required.has(key)}
            value={value[key]}
            path={path ? `${path}.${key}` : key}
            errors={errors}
            onChange={(v) => {
              const next = { ...value };
              if (v === undefined) delete next[key];
              else next[key] = v;
              onChange(next);
            }}
          />
        ))}
    </>
  );
}

type FieldProps = {
  name: string;
  schema: Json;
  required: boolean;
  value: unknown;
  path: string;
  errors: Record<string, string>;
  onChange: (v: unknown) => void;
};

// Site icons are files the browser loads, so they must be uploads, and small ones.
const PICTURE_LIMITS: Record<string, Limits> = {
  favicon: { maxSide: 256, type: 'image/png' },
  ogImage: { maxSide: 1600, type: 'image/jpeg' }
};
const isPicture = (s: Json) => s.type === 'object' && Object.keys(s.properties ?? {}).join() === 'asset';

function Field({ name, schema: s, required, value, path, errors, onChange }: FieldProps) {
  const label = labelFor(name);
  const error = errors[path];
  if (isPicture(s))
    return (
      <PictureField
        label={label}
        value={value as { asset: string } | undefined}
        required={required}
        onChange={onChange}
        {...(name in PICTURE_LIMITS ? { uploadsOnly: true, limits: PICTURE_LIMITS[name] } : {})}
      />
    );
  if (s.enum)
    return (
      <SelectField
        label={label}
        options={s.enum}
        // An optional choice can be unset: show that as "None", not as the first option.
        value={value === undefined ? (required ? String(s.enum[0]) : '') : String(value)}
        optional={!required}
        onChange={(v) => onChange(v === '' ? undefined : v)}
      />
    );
  switch (s.type) {
    case 'boolean':
      return <CheckField label={label} checked={value === true} onChange={onChange} />;
    case 'number':
    case 'integer':
      return (
        <TextField
          label={label}
          type="number"
          required={required}
          value={value === undefined ? '' : String(value)}
          error={error}
          onChange={(t) => onChange(t === '' ? (required ? (s.minimum ?? 0) : undefined) : Number(t))}
        />
      );
    case 'string':
      return (
        <TextField
          label={label}
          required={required}
          multiline={(s.maxLength ?? 0) >= 300 && !LINK_KEYS.has(name)}
          maxLength={s.maxLength}
          hint={hintFor(name, s)}
          value={typeof value === 'string' ? value : ''}
          error={error}
          // An empty optional field means "not set".
          onChange={(t) => onChange(!required && t === '' ? undefined : t)}
        />
      );
    case 'array':
      if (s.items?.type === 'string' && (s.items.maxLength ?? 0) < 200)
        return (
          <TagsField
            label={label}
            value={(value as string[]) ?? []}
            error={firstUnder(errors, path)}
            onChange={onChange}
          />
        );
      return (
        <ListField
          label={label}
          schema={s}
          value={(value as unknown[]) ?? []}
          path={path}
          errors={errors}
          onChange={onChange}
        />
      );
    case 'object': {
      if (!required && value === undefined)
        return (
          <button type="button" className="pf-button pf-add" onClick={() => onChange(blank(s))}>
            Add {label.toLowerCase()}
          </button>
        );
      return (
        <FieldGroup legend={label}>
          <SchemaForm
            schema={s}
            value={(value as Record<string, unknown>) ?? {}}
            path={path}
            errors={errors}
            onChange={onChange}
          />
          {!required && (
            <button type="button" className="pf-button" onClick={() => onChange(undefined)}>
              Remove {label.toLowerCase()}
            </button>
          )}
        </FieldGroup>
      );
    }
    default:
      return null;
  }
}

const firstUnder = (errors: Record<string, string>, path: string) =>
  Object.entries(errors).find(([k]) => k === path || k.startsWith(`${path}[`))?.[1];

function SelectField({
  label,
  options,
  value,
  optional,
  onChange
}: {
  label: string;
  options: string[];
  value: string;
  optional?: boolean;
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="pf-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="pf-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {optional && <option value="">None</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {labelFor(o)}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Short words as one comma-separated line. Keeps the raw text while typing, so "a, " is not cut back. */
function TagsField({
  label,
  value,
  error,
  onChange
}: {
  label: string;
  value: string[];
  error: string | undefined;
  onChange: (v: string[]) => void;
}) {
  const [text, setText] = useState(() => value.join(', '));
  const [seen, setSeen] = useState(value);
  const parse = (t: string) =>
    t
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
  if (value !== seen) {
    setSeen(value);
    if (parse(text).join() !== value.join()) setText(value.join(', '));
  }
  return (
    <TextField
      label={label}
      value={text}
      hint="Separate with commas"
      error={error}
      onChange={(t) => {
        setText(t);
        onChange(parse(t));
      }}
    />
  );
}

/** A list of items (jobs, projects, paragraphs): each one opens to edit, and can move or go. */
function ListField({
  label,
  schema: s,
  value,
  path,
  errors,
  onChange
}: {
  label: string;
  schema: Json;
  value: unknown[];
  path: string;
  errors: Record<string, string>;
  onChange: (v: unknown[]) => void;
}) {
  const item = s.items!;
  const max = s.maxItems ?? Infinity;
  const min = s.minItems ?? 0;
  const move = (i: number, by: number) => {
    const next = [...value];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const set = (i: number, v: unknown) => onChange(value.map((x, j) => (j === i ? v : x)));
  const titleOf = (v: unknown, i: number) => {
    if (typeof v === 'string') return v.slice(0, 60) || `${i + 1}`;
    if (isPicture(item)) return `Picture ${i + 1}`;
    const first = Object.entries((v as Record<string, unknown>) ?? {}).find(
      ([k, x]) => k !== 'id' && typeof x === 'string' && x
    )?.[1];
    return (first as string | undefined)?.slice(0, 60) || `${i + 1}`;
  };
  return (
    <div className="pf-list" role="group" aria-label={label}>
      <p className="pf-list-label">
        {label}{' '}
        <span>
          ({value.length}
          {Number.isFinite(max) ? ` of ${max}` : ''})
        </span>
      </p>
      {value.map((v, i) => {
        const at = `${path}[${i}]`;
        const broken = Object.keys(errors).some((k) => k === at || k.startsWith(`${at}.`) || k.startsWith(`${at}[`));
        const name = titleOf(v, i);
        return (
          <details key={i} className="pf-item" data-invalid={broken || undefined} open={broken || undefined}>
            <summary>
              <span className="pf-item-title">{name}</span>
              {broken && <span className="pf-item-error">Needs a fix</span>}
            </summary>
            <div className="pf-item-body">
              {isPicture(item) ? (
                <PictureField
                  label={`${label} ${i + 1}`}
                  value={v as { asset: string } | undefined}
                  required
                  onChange={(x) => set(i, x)}
                />
              ) : item.type === 'object' ? (
                <SchemaForm
                  schema={item}
                  value={v as Record<string, unknown>}
                  path={at}
                  errors={errors}
                  onChange={(x) => set(i, x)}
                />
              ) : (
                <TextField
                  label={`${label} ${i + 1}`}
                  multiline
                  maxLength={item.maxLength}
                  hint={hintFor(path.split('.').pop() ?? '', item)}
                  value={String(v ?? '')}
                  error={errors[at]}
                  onChange={(t) => set(i, t)}
                />
              )}
              <div className="pf-actions">
                <button
                  type="button"
                  className="pf-button"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  aria-label={`Move ${name} up`}
                >
                  Up
                </button>
                <button
                  type="button"
                  className="pf-button"
                  disabled={i === value.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={`Move ${name} down`}
                >
                  Down
                </button>
                <button
                  type="button"
                  className="pf-button"
                  disabled={value.length <= min}
                  onClick={() => onChange(value.filter((_, j) => j !== i))}
                  aria-label={`Remove ${name}`}
                >
                  Remove
                </button>
              </div>
            </div>
          </details>
        );
      })}
      {value.length < max && (
        <button type="button" className="pf-button pf-add" onClick={() => onChange([...value, blank(item)])}>
          Add to {label.toLowerCase()}
        </button>
      )}
    </div>
  );
}
