import { z } from 'zod';
import { AssetMeta, isSafeHref, Profile, SectionInstance, Site, type PortfolioConfig } from '@portfolioforge/schema';
import type { SectionRegistry } from './section';

// The words of a config: every text a visitor reads, found by walking the config with the JSON Schema of each
// part. The builder's "Translate the site" sends them; `translations` maps them to another language.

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
export type TextEntry = { path: (string | number)[]; text: string; max?: number };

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

const cache = new WeakMap<z.ZodType, S>();
const json = (schema: z.ZodType) => {
  let s = cache.get(schema);
  if (!s) cache.set(schema, (s = z.toJSONSchema(schema, { unrepresentable: 'any', io: 'input' }) as S));
  return s;
};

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
  !v.startsWith('builtin:') &&
  // A code block of a blog post (its text starts with a fence) is code in every language.
  !v.startsWith('```');

function walk(value: unknown, s: S | undefined, path: TextEntry['path'], key: string, out: TextEntry[]) {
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
const NONE = z.never();
/** One section's title and content, as JSON Schema, made once per kind: the walk runs on every edit. */
const sectionJson = new WeakMap<z.ZodType, S>();
const sectionSchema = (content: z.ZodType) => {
  let s = sectionJson.get(content);
  if (!s) sectionJson.set(content, (s = json(z.strictObject({ title: SectionInstance.shape.title, content }))));
  return s;
};

/**
 * Every text of the config, by part: the profile, site settings and alt texts first, then each section (its
 * title and content). The name stays as written unless `name` is set.
 */
export function texts(
  config: PortfolioConfig,
  registry: SectionRegistry,
  name = false
): { part: string; entries: TextEntry[] }[] {
  const head: TextEntry[] = [];
  const { profile, site, assets } = config;
  walk({ profile, site, assets }, json(Head), [], '', head);
  const parts = [{ part: 'profile', entries: name ? head : head.filter((e) => e.path.join('.') !== 'profile.name') }];
  config.sections.forEach((sec, i) => {
    const def = registry[sec.kind];
    const entries: TextEntry[] = [];
    walk({ title: sec.title, content: sec.content }, sectionSchema(def?.schema ?? NONE), ['sections', i], '', entries);
    if (entries.length) parts.push({ part: sec.id, entries });
  });
  return parts;
}

const entriesOf = (config: PortfolioConfig, registry: SectionRegistry, name: boolean) =>
  texts(config, registry, name).flatMap((p) => p.entries);

const dictionary = (config: PortfolioConfig, language: string) =>
  config.translations?.find((t) => t.language === language && t.language !== config.site.language)?.texts;

/**
 * The config as its page in `language` shows it: each text that `translations` has for that language is
 * replaced, every other text stays in the main language, and `site.language` is `language`. Only the texts the
 * walk finds are written, never a link, id, picture or choice. The main language, or one with no entry, gives
 * the config as it is.
 */
export function translateConfig(config: PortfolioConfig, language: string, registry: SectionRegistry) {
  const dict = dictionary(config, language);
  if (!dict) return config;
  const next = structuredClone(config) as unknown as Record<string | number, unknown>;
  for (const { path, text } of entriesOf(config, registry, true)) {
    // Own keys only: a text such as "constructor" or "__proto__" must not reach the object's prototype.
    if (!Object.hasOwn(dict, text)) continue;
    let node = next;
    for (const p of path.slice(0, -1)) node = node[p] as Record<string | number, unknown>;
    node[path.at(-1)!] = dict[text];
  }
  const out = next as unknown as PortfolioConfig;
  return { ...out, site: { ...out.site, language } };
}

/** The texts of the page (without the name) that `language` has no translation for yet, each text once. */
export function untranslated(config: PortfolioConfig, language: string, registry: SectionRegistry): TextEntry[] {
  const dict = dictionary(config, language) ?? {};
  const seen = new Set<string>();
  return entriesOf(config, registry, false).filter(
    (e) => !Object.hasOwn(dict, e.text) && !seen.has(e.text) && seen.add(e.text)
  );
}
