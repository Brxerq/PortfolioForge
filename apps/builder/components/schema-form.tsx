'use client';
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode
} from 'react';
import { BUILTINS } from '@portfolioforge/engine';
import { SOCIAL_KINDS, type SocialKind } from '@portfolioforge/schema';
import { Blocks, joinBlocks, splitBlocks } from '@portfolioforge/sections';
import { socialTitle } from '@portfolioforge/themes/classic';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import { keepMoveFocus } from '../lib/focus';
import { fill, useLang, useT } from '../lib/i18n';
import type { Limits } from '../lib/image';
import type { Json } from '../lib/json-schema';
import { hintFor, labelFor, LINK_KEYS } from '../lib/labels';
import { CvField } from './cv-field';
import { ManyPictures } from './many-pictures';
import { PictureField } from './picture-field';
import { Hint } from './said';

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
  // A gallery add comes after an upload: it must build on the newest item, or it would undo the cover just set.
  const latest = useRef({ value, onChange });
  useEffect(() => {
    latest.current = { value, onChange };
  });
  const gallery = schema.properties?.gallery;
  const pictures = Array.isArray(value.gallery) ? value.gallery : [];
  // "Get screenshot" is for a project: its cover sits next to a gallery of pictures.
  const shot =
    schema.properties?.cover && gallery?.type === 'array' && gallery.items && isPicture(gallery.items)
      ? {
          galleryRoom: pictures.length < (gallery.maxItems ?? Infinity),
          addToGallery: (pic: { asset: string }) => {
            const { value: now, onChange: set } = latest.current;
            const list = Array.isArray(now.gallery) ? now.gallery : [];
            if (list.length < (gallery.maxItems ?? Infinity)) set({ ...now, gallery: [...list, pic] });
          }
        }
      : undefined;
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
            {...(key === 'cover' && shot ? { shot } : {})}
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
  shot?: ComponentProps<typeof PictureField>['shot'];
  onChange: (v: unknown) => void;
};

// Site icons are files the browser loads, so they must be uploads, and small ones.
const PICTURE_LIMITS: Record<string, Limits> = {
  favicon: { maxSide: 256, type: 'image/png' },
  ogImage: { maxSide: 1600, type: 'image/jpeg' }
};
// Links (also mailto:, tel: and #anchors), web addresses, emails and language tags read left to right everywhere.
const ltrField = (name: string, s: Json) =>
  LINK_KEYS.has(name) || name === 'url' || name === 'email' || (name === 'language' && !!s.pattern);
const isPicture = (s: Json) => s.type === 'object' && Object.keys(s.properties ?? {}).join() === 'asset';
/** A list of pictures, or of items whose `image` is a picture (a gallery, a strip): it takes many files at once. */
const holdsPictures = (item: Json) =>
  isPicture(item) || (item.type === 'object' && !!item.properties?.image && isPicture(item.properties.image));

/** True inside a section whose pictures may be videos (a gallery, projects, a video section): not a logo or a poster. */
export const TakesVideo = createContext(false);

/** A label inside a sentence starts small, except in German, where nouns keep their capital, and an acronym ("CV"). */
const useLower = () => {
  const lang = useLang();
  return (label: string) => (lang === 'de' || /^\p{Lu}{2}/u.test(label) ? label : label.toLocaleLowerCase(lang));
};

function Field({ name, schema: s, required, value, path, errors, shot, onChange }: FieldProps) {
  // Redraws on a language switch; labelFor reads the same language.
  const { form } = useT();
  const lower = useLower();
  const label = labelFor(name);
  const error = errors[path];
  const video = useContext(TakesVideo);
  if (name === 'path' && s.pattern?.includes('pdf'))
    return <CvField value={typeof value === 'string' ? value : ''} error={error} onChange={onChange} />;
  if (isPicture(s))
    return (
      <PictureField
        label={label}
        value={value as { asset: string } | undefined}
        required={required}
        // "Get logo" is for a company in a list (a job, a school, a certificate, a project), not the site's own logo.
        logo={/\]\.logo$/.test(path)}
        name={name}
        video={video && !/\]\.logo$/.test(path) && name !== 'poster'}
        // The video section's own video: a player with sound, never decorative.
        player={video && name === 'video'}
        {...(shot ? { shot } : {})}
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
    case 'boolean': {
      // An unset field means its default; ticking it back to the default unsets it again.
      const on = s.default === true;
      return (
        <CheckField
          label={label}
          checked={value === undefined ? on : value === true}
          onChange={(v) => onChange(on && v ? undefined : v)}
        />
      );
    }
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
    case 'string': {
      const hint = hintFor(name, s);
      return (
        <TextField
          label={label}
          required={required}
          multiline={(s.maxLength ?? 0) >= 300 && !LINK_KEYS.has(name)}
          limit={s.maxLength}
          dir={ltrField(name, s) ? 'ltr' : undefined}
          hint={hint && name !== 'bio' ? <Hint text={hint} /> : hint}
          value={typeof value === 'string' ? value : ''}
          error={error}
          // An empty optional field means "not set".
          onChange={(t) => onChange(!required && t === '' ? undefined : t)}
        />
      );
    }
    case 'array':
      // A blog post's body: one box to write in, not a box per block.
      if (name === 'body' && s.items?.type === 'string')
        return (
          <BodyField
            label={label}
            value={(value as string[]) ?? []}
            error={firstUnder(errors, path)}
            onChange={onChange}
          />
        );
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
            {fill(form.addPart, { label: lower(label) })}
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
              {fill(form.removePart, { label: lower(label) })}
            </button>
          )}
        </FieldGroup>
      );
    }
    default:
      return null;
  }
}

// A choice shows a readable name. Social kinds use the names the site shows ("GitHub", not "Github").
const optionText = (o: string) =>
  (SOCIAL_KINDS as readonly string[]).includes(o) ? socialTitle(o as SocialKind) : labelFor(o);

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
  const t = useT();
  return (
    <div className="pf-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="pf-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {optional && <option value="">{t.none}</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {optionText(o)}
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
  const t = useT();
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
      hint={t.form.commas}
      error={error}
      onChange={(t) => {
        setText(t);
        onChange(parse(t));
      }}
    />
  );
}

/**
 * A blog post's body as one box. An empty line ends a block, and code between two fence lines stays one block
 * (`splitBlocks`). The post is drawn under the box as the page draws it. Keeps the raw text while typing, so an
 * empty line just typed is not cut back.
 */
function BodyField({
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
  const t = useT();
  const [text, setText] = useState(() => joinBlocks(value));
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    // A change from outside (Undo, AI) replaces the text; the echo of what was just typed does not.
    if (joinBlocks(splitBlocks(text)) !== joinBlocks(value)) setText(joinBlocks(value));
  }
  return (
    <div className="pf-body">
      <TextField
        label={label}
        multiline
        hint={<Hint text={t.hints.body} />}
        value={text}
        error={error}
        onChange={(x) => {
          setText(x);
          onChange(splitBlocks(x));
        }}
      />
      {value.length > 0 && (
        <div className="pf-body-preview" role="group" aria-label={`${label}: ${t.bar.preview}`}>
          <Blocks blocks={value} />
        </div>
      )}
    </div>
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
  const m = useT();
  const t = m.form;
  const lower = useLower();
  const video = useContext(TakesVideo);
  const item = s.items!;
  const max = s.maxItems ?? Infinity;
  const min = s.minItems ?? 0;
  // A key per item that moves with it, so focus and an open item stay with the item a person moved, not its place.
  // shortcut: a list changed from outside (Undo, AI) keeps keys by place, as before; fine, nothing is focused then.
  const keys = useRef<number[]>([]);
  const nextKey = useRef(0);
  while (keys.current.length < value.length) keys.current.push(nextKey.current++);
  keys.current.length = value.length;
  const move = (i: number, by: number) => {
    const next = [...value];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    const k = keys.current;
    [k[i], k[i + by]] = [k[i + by]!, k[i]!];
    onChange(next);
  };
  const remove = (i: number) => {
    keys.current.splice(i, 1);
    onChange(value.filter((_, j) => j !== i));
  };
  const set = (i: number, v: unknown) => onChange(value.map((x, j) => (j === i ? v : x)));
  const titleOf = (v: unknown, i: number) => {
    if (typeof v === 'string') return v.slice(0, 60) || `${i + 1}`;
    if (isPicture(item)) return fill(t.picture, { n: i + 1 });
    const first = Object.entries((v as Record<string, unknown>) ?? {}).find(
      ([k, x]) => k !== 'id' && typeof x === 'string' && x
    );
    if (!first) return `${i + 1}`;
    const [key, text] = first as [string, string];
    // A choice like "github" shows as the select shows it.
    return item.properties?.[key]?.enum ? optionText(text) : text.slice(0, 60);
  };
  // Short texts (bullet points, paragraphs) show as boxes to type in at once; other items open to edit.
  const plain = !isPicture(item) && item.type !== 'object';
  // A list inside an item (a job's positions) starts open, so its fields are in sight once the item opens.
  const nested = path.includes(']');
  const [added, setAdded] = useState(-1);
  const list = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  // The removed item took focus with it: the item before keeps it (its title, or its own Remove), else Add.
  const removeAndFocus = (i: number) => {
    remove(i);
    requestAnimationFrame(() => {
      const before = list.current?.querySelectorAll(':scope > .pf-item')[i - 1];
      const to = before?.matches('details')
        ? before.querySelector(':scope > summary')
        : before?.querySelector('[data-action="remove"]:not(:disabled)');
      ((to as HTMLElement | null) ?? addButton.current)?.focus();
    });
  };
  return (
    <div ref={list} className="pf-list" role="group" aria-label={label}>
      <p className="pf-list-label">
        {label}{' '}
        <span>
          ({value.length}
          {Number.isFinite(max) ? fill(t.of, { max }) : ''})
        </span>
      </p>
      {!value.length && <p className="pf-empty">{m.states.emptyList}</p>}
      {value.map((v, i) => {
        const at = `${path}[${i}]`;
        const broken = Object.keys(errors).some((k) => k === at || k.startsWith(`${at}.`) || k.startsWith(`${at}[`));
        const name = titleOf(v, i);
        const actions = (
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              disabled={i === 0}
              onClick={(e) => {
                move(i, -1);
                keepMoveFocus(e.currentTarget, 'next');
              }}
              aria-label={fill(t.moveUp, { name })}
            >
              {t.up}
            </button>
            <button
              type="button"
              className="pf-button"
              disabled={i === value.length - 1}
              onClick={(e) => {
                move(i, 1);
                keepMoveFocus(e.currentTarget, 'previous');
              }}
              aria-label={fill(t.moveDown, { name })}
            >
              {t.down}
            </button>
            <button
              type="button"
              className="pf-button"
              disabled={value.length <= min}
              data-action="remove"
              onClick={() => removeAndFocus(i)}
              aria-label={fill(t.remove, { name })}
            >
              {t.removeButton}
            </button>
          </div>
        );
        if (plain)
          return (
            <div key={keys.current[i]} className="pf-item pf-item-plain" data-invalid={broken || undefined}>
              <TextField
                label={`${label} ${i + 1}`}
                multiline
                limit={item.maxLength}
                hint={hintFor(path.split('.').pop() ?? '', item)}
                value={String(v ?? '')}
                error={errors[at]}
                onChange={(t) => set(i, t)}
              />
              {actions}
            </div>
          );
        return (
          <Item key={keys.current[i]} open={broken || nested || i === added} broken={broken}>
            <summary>
              <span className="pf-item-title">{name}</span>
              {broken && <span className="pf-item-error">{t.needsFix}</span>}
            </summary>
            <div className="pf-item-body">
              {isPicture(item) ? (
                <PictureField
                  label={`${label} ${i + 1}`}
                  value={v as { asset: string } | undefined}
                  required
                  video={video}
                  onChange={(x) => set(i, x)}
                />
              ) : (
                <SchemaForm
                  schema={item}
                  value={v as Record<string, unknown>}
                  path={at}
                  errors={errors}
                  onChange={(x) => set(i, x)}
                />
              )}
              {actions}
            </div>
          </Item>
        );
      })}
      {value.length < max && holdsPictures(item) && (
        <ManyPictures
          room={max - value.length}
          add={(pictures) =>
            onChange([
              ...value,
              ...pictures.map((p) => (isPicture(item) ? p : { ...(blank(item) as object), image: p }))
            ])
          }
        />
      )}
      {value.length < max && (
        <button
          ref={addButton}
          type="button"
          className="pf-button pf-add"
          onClick={() => {
            setAdded(value.length);
            onChange([...value, blank(item)]);
          }}
        >
          {fill(t.add, { list: lower(label) })}
        </button>
      )}
    </div>
  );
}

/**
 * One list item that opens to edit. It opens by itself when it needs a fix or is new, and then stays open
 * until the person closes it: fixing the last problem does not snap it shut under the cursor.
 */
function Item({ open, broken, children }: { open: boolean; broken: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (open && ref.current) ref.current.open = true;
  }, [open]);
  return (
    <details ref={ref} className="pf-item" data-invalid={broken || undefined}>
      {children}
    </details>
  );
}
