import { z } from 'zod';
import { AssetMeta, isSafeHref, Profile, SectionInstance, Site, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { toJson } from '../json-schema';
import { fill, messagesNow } from '../i18n';
import { pathLabel } from '../labels';
import { proposalFrom, proposeValue, type Proposed } from './propose';
import { readTexts, textsJson } from './translate-texts';
import { fence, RULES, type Ask } from './types';

export { readTexts };

// "Translate the site": every text of the config, in several requests, merged into one proposal.
// Only the texts are sent, each under a short key; ids, links, dates, pictures and choices never leave, so a
// reply cannot change them. A reply with a key that was not asked for, or a text whose links differ, is refused.

/** The JSON Schema keys the walk reads. */
type S = {
  type?: string | string[];
  properties?: Record<string, S>;
  additionalProperties?: S | boolean;
  items?: S;
  anyOf?: S[];
  oneOf?: S[];
  enum?: unknown[];
  const?: unknown;
  pattern?: string;
  format?: string;
  maxLength?: number;
};

/** One text of the config: where it is, what it says, and its field's limit. */
export type Entry = { path: (string | number)[]; text: string; max?: number };
/** One request: its texts by key, and every place each key is written back to. */
export type Chunk = { part: string; texts: Record<string, string>; at: Record<string, Entry[]> };

/**
 * Fields that are plain text in the JSON Schema but are not words to translate: their checks are refinements
 * the JSON Schema cannot show (links, dates, time zones), or they name a thing (a handle, a code language).
 */
const FIXED = new Set([
  'id',
  'kind',
  'variant',
  'href',
  'url',
  'link',
  'asset',
  'email',
  'handle',
  'timeZone',
  'date',
  'start',
  'end',
  'path',
  'placeholder',
  'language',
  // Names stay as written, and a testimonial is a client's own words.
  'company',
  'school',
  'issuer',
  'quote'
]);
/** Text and section content are split into requests of about this many characters, so no reply is too long. */
export const BUDGET = 4000;

const branch = (s: S, value: unknown): S | undefined => {
  const alt = s.anyOf ?? s.oneOf;
  if (!alt) return s;
  const type = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  return alt.find((a) => a.type === type || (type === 'object' && a.properties) || (type === 'string' && a.enum));
};

/** Whether a string at `key` with schema `s` is words to translate. */
const isText = (s: S, key: string, v: string) =>
  !s.enum &&
  s.const === undefined &&
  !s.pattern &&
  !s.format &&
  !FIXED.has(key) &&
  /\p{L}/u.test(v) &&
  !isSafeHref(v.trim()) &&
  !v.startsWith('builtin:');

function walk(value: unknown, s: S | undefined, path: Entry['path'], key: string, out: Entry[]) {
  s = s && branch(s, value);
  if (!s) return;
  if (typeof value === 'string') {
    if (isText(s, key, value)) out.push({ path, text: value, max: s.maxLength });
  } else if (Array.isArray(value)) {
    if (s.items) value.forEach((v, i) => walk(v, s.items, [...path, i], key, out));
  } else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) {
      const sub =
        s.properties?.[k] ?? (typeof s.additionalProperties === 'object' ? s.additionalProperties : undefined);
      walk(v, sub, [...path, k], s.properties?.[k] ? k : key, out);
    }
}

const Head = z.strictObject({ profile: Profile, site: Site, assets: z.record(z.string(), AssetMeta) });

/**
 * Every text of the config, by part: the profile, site settings and alt texts first, then each section (its
 * title and content). The name stays as written unless `name` is set.
 */
export function texts(config: PortfolioConfig, name = false): { part: string; entries: Entry[] }[] {
  const head: Entry[] = [];
  const { profile, site, assets } = config;
  walk({ profile, site, assets }, toJson(Head) as S, [], '', head);
  const parts = [{ part: 'profile', entries: name ? head : head.filter((e) => e.path.join('.') !== 'profile.name') }];
  config.sections.forEach((sec, i) => {
    const def = registry[sec.kind as keyof typeof registry];
    const entries: Entry[] = [];
    const schema = z.strictObject({ title: SectionInstance.shape.title, content: def?.schema ?? z.never() });
    walk({ title: sec.title, content: sec.content }, toJson(schema) as S, ['sections', i], '', entries);
    if (entries.length) parts.push({ part: sec.id, entries });
  });
  return parts;
}

/** The requests: each part split where it passes `BUDGET`. The same text twice in a request is sent once. */
export function chunks(config: PortfolioConfig, name = false): Chunk[] {
  const out: Chunk[] = [];
  for (const { part, entries } of texts(config, name)) {
    let chunk: Chunk | undefined;
    let size = 0;
    const keyOf = new Map<string, string>();
    for (const e of entries) {
      let key = chunk && keyOf.get(e.text);
      if (!chunk || (!key && size + e.text.length > BUDGET && size > 0)) {
        out.push((chunk = { part, texts: {}, at: {} }));
        keyOf.clear();
        size = 0;
        key = undefined;
      }
      if (!key) {
        key = `t${Object.keys(chunk.texts).length}`;
        keyOf.set(e.text, key);
        chunk.texts[key] = e.text;
        chunk.at[key] = [];
        size += e.text.length;
      }
      chunk.at[key]!.push(e);
    }
  }
  return out;
}

/** Every link in a text, in order: a translation must keep them as they are. */
const links = (text: string) => (text.match(/(?:https?:\/\/|mailto:|tel:)[^\s)\]]+|\]\(#[^)]*\)/g) ?? []).join(' ');
const count = (text: string, mark: string) => text.split(mark).length - 1;
/** What a translation must keep from its source text, each with what the model is told when it does not. */
const KEEP: [string, (text: string) => string][] = [
  ['the links', links],
  ['the numbers', (t) => (t.match(/\d+/g) ?? []).join(' ')],
  ['the ** marks', (t) => String(count(t, '**'))],
  ['the * marks', (t) => String(count(t, '*'))],
  ['the [ marks', (t) => String(count(t, '['))],
  ['the ]( marks', (t) => String(count(t, ']('))]
];

/** The longest text the places of `key` take. */
const maxOf = (chunk: Chunk, key: string) => Math.min(...chunk.at[key]!.map((e) => e.max ?? Infinity));

/**
 * The reply of one chunk: exactly its keys, each a text with the same links, numbers and marks as its source.
 * With `limits`, each also inside its field's limit.
 */
export function replySchema(chunk: Chunk, limits = true) {
  const shape = Object.fromEntries(
    Object.keys(chunk.at).map((key) => {
      const max = maxOf(chunk, key);
      return [key, limits && Number.isFinite(max) ? z.string().min(1).max(max) : z.string().min(1)];
    })
  );
  return z.strictObject(shape).superRefine((value, ctx) => {
    for (const [key, text] of Object.entries(value))
      for (const [what, read] of KEEP)
        if (read(text) !== read(chunk.texts[key]!))
          ctx.addIssue({ code: 'custom', path: [key], message: `Keep ${what} as they are in the source text` });
  });
}

/** The config with each key's translation written to every place that held its text; `skip` keys stay. */
function write(config: PortfolioConfig, chunk: Chunk, value: Record<string, string>, skip = new Set<string>()) {
  const next = structuredClone(config) as unknown as Record<string | number, unknown>;
  for (const [key, at] of Object.entries(chunk.at))
    if (!skip.has(key))
      for (const { path } of at) {
        let node = next;
        for (const p of path.slice(0, -1)) node = node[p] as Record<string | number, unknown>;
        node[path.at(-1)!] = value[key];
      }
  return next as unknown as PortfolioConfig;
}

/** Where a text is, in the words of the form: "Live sites › Title", "Profile › Bio 2". */
export function placeOf(config: PortfolioConfig, path: Entry['path']): string {
  const [top, at] = path;
  const sec = top === 'sections' ? config.sections[at as number] : undefined;
  const part = sec
    ? (sec.title ?? registry[sec.kind as keyof typeof registry]?.label ?? sec.id)
    : top === 'assets'
      ? `${pathLabel('assets')} ${String(at)}`
      : pathLabel(String(top));
  const last = path.at(-1)!;
  const field = typeof last === 'number' ? `${String(path.at(-2))}[${last}]` : last;
  return `${part} › ${pathLabel(field)}`;
}

/** A chunk with only `keys`. */
const pick = (chunk: Chunk, keys: string[]): Chunk => ({
  part: chunk.part,
  texts: Object.fromEntries(keys.map((k) => [k, chunk.texts[k]!])),
  at: Object.fromEntries(keys.map((k) => [k, chunk.at[k]!]))
});

/** The language's English name for the prompt (`es` is Spanish), else the tag. */
function languageName(tag: string) {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(tag) ?? tag;
  } catch {
    return tag;
  }
}

/** Whether `tag` is a language tag the site takes (`site.language`). */
export const isLanguage = (tag: string) => Site.shape.language.safeParse(tag).success;

/**
 * Translates every text of the site into `language` and sets `site.language`, as one proposal. The requests go
 * one after another; `onProgress` says which one is on its way. A request that fails after its one retry, or a
 * cancel, stops them all, and nothing is proposed.
 */
export async function translateSite(input: {
  config: PortfolioConfig;
  language: string;
  name?: boolean;
  ask: Ask;
  signal?: AbortSignal;
  onProgress?: (at: number, count: number) => void;
  onRetry?: () => void;
}): Promise<Proposed> {
  const { config, language } = input;
  if (!isLanguage(language)) return { ok: false, message: `"${language}" is not a language tag such as es or pt-BR.` };
  const list = chunks(config, input.name);
  const system = `You translate the text of a person's portfolio page into ${languageName(language)} (${language}).
You get a JSON object of texts by key. Return the same keys, every one and no other, each with its text translated.
Keep the names of people, companies, schools, products and technologies as they are written.
Keep **bold**, *italic* and [text](link) marks, and keep every link exactly as it is; translate only the words.
Keep numbers as they are, in the same digits. Keep each text inside its limit.
${RULES}`;
  let acc = config;
  // The person never sees the keys: a problem names the place the text is in.
  const named = (chunk: Chunk, message: string) =>
    message.replace(/\bt\d+(?=:)/g, (k) => (chunk.at[k] ? placeOf(config, chunk.at[k][0]!.path) : k));
  for (const [i, chunk] of list.entries()) {
    if (input.signal?.aborted) return { ok: false, message: 'Cancelled', cancelled: true };
    input.onProgress?.(i + 1, list.length);
    // First without the length limits: a text that is too long is kept back and shortened on its own below,
    // so the rest of the chunk is not asked again.
    let reply: Record<string, string> = {};
    let over: string[] = [];
    const r = await proposeValue({
      config: acc,
      schema: replySchema(chunk, false),
      system,
      user: `Texts to translate:\n${fence('content', textsJson(chunk.texts))}`,
      apply: (c, value) => {
        reply = value;
        over = Object.keys(value).filter((k) => value[k]!.length > maxOf(chunk, k));
        return write(c, chunk, value, new Set(over));
      },
      ask: input.ask,
      signal: input.signal,
      onRetry: input.onRetry
    });
    if (input.signal?.aborted) return { ok: false, message: r.ok ? 'Cancelled' : r.message, cancelled: true };
    if (!r.ok) return { ...r, message: named(chunk, r.message) };
    acc = r.proposal.proposed;
    if (!over.length) continue;
    const long = pick(chunk, over);
    input.onRetry?.();
    const short = await proposeValue({
      config: acc,
      schema: replySchema(long),
      system,
      user: `These translations are longer than their fields allow. Shorten each one to its limit, keeping its meaning, links, numbers and marks.
Source texts:
${fence('content', textsJson(long.texts))}
Your translations:
${fence('content', textsJson(Object.fromEntries(over.map((k) => [k, reply[k]!]))))}`,
      apply: (c, value) => write(c, long, value),
      ask: input.ask,
      signal: input.signal,
      onRetry: input.onRetry
    });
    if (input.signal?.aborted) return { ok: false, message: 'Cancelled', cancelled: true };
    const m = messagesNow().translate;
    if (!short.ok)
      return {
        ok: false,
        message: fill(m.stillLong, {
          list: over
            .map((k) => fill(m.atMost, { place: placeOf(config, long.at[k]![0]!.path), max: maxOf(long, k) }))
            .join('; ')
        })
      };
    acc = short.proposal.proposed;
  }
  return proposalFrom(config, { ...acc, site: { ...acc.site, language } });
}
