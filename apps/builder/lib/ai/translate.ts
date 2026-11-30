import { z } from 'zod';
import { texts as engineTexts, type TextEntry } from '@portfolioforge/engine';
import { Site, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { fill, messagesNow } from '../i18n';
import { pathLabel } from '../labels';
import { proposalFrom, proposeValue, type Proposed } from './propose';
import { readTexts, textsJson } from './translate-texts';
import { fence, RULES, type Ask } from './types';

export { readTexts };

// "Translate the site": every text of the config, in several requests, merged into one proposal.
// Only the texts are sent, each under a short key; ids, links, dates, pictures and choices never leave, so a
// reply cannot change them. A reply with a key that was not asked for, or a text whose links differ, is refused.

/** One text of the config: where it is, what it says, and its field's limit. */
export type Entry = TextEntry;
/** One request: its texts by key, and every place each key is written back to. */
export type Chunk = { part: string; texts: Record<string, string>; at: Record<string, Entry[]> };

/** Text and section content are split into requests of about this many characters, so no reply is too long. */
export const BUDGET = 4000;

/**
 * Every text of the config, by part: the profile, site settings and alt texts first, then each section (its
 * title and content). The name stays as written unless `name` is set.
 */
export const texts = (config: PortfolioConfig, name = false) => engineTexts(config, registry, name);

/**
 * The requests: each part split where it passes `BUDGET`. The same text twice in a request is sent once. A text
 * that `skip` names is left out (one that already has its translation).
 */
export function chunks(config: PortfolioConfig, name = false, skip?: (text: string) => boolean): Chunk[] {
  const out: Chunk[] = [];
  for (const { part, entries } of texts(config, name)) {
    let chunk: Chunk | undefined;
    let size = 0;
    const keyOf = new Map<string, string>();
    for (const e of entries) {
      if (skip?.(e.text)) continue;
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
// A bare link ends at the first character a URL cannot hold, so a CJK word right after it is not part of it.
// A `[words](target)` link is read whole, as the page reads it (RICH_TOKEN): `(https://a.com。b.com)` opens b.com.
const links = (text: string) =>
  (text.match(/\]\([^)\s]+\)|(?:https?:\/\/|mailto:|tel:)[\w\-.~:/?#[@!$&'*+,;=%]+/g) ?? [])
    .map((l) => l.replace(/[.,;:!?]+$/, ''))
    .join(' ');
const count = (text: string, mark: string) => text.split(mark).length - 1;
/** What a translation must keep from its source text, each with what the model is told when it does not. */
const KEEP: [string, (text: string) => string][] = [
  ['the links', links],
  ['the numbers', (t) => (t.match(/\d+/g) ?? []).join(' ')],
  ['the ** marks', (t) => String(count(t, '**'))],
  ['the * marks', (t) => String(count(t, '*'))],
  ['the == marks', (t) => String(count(t, '=='))],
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
  /** Add the translation as one more language of the site (`translations`) instead of replacing the text. */
  into?: boolean;
}): Promise<Proposed> {
  const { config, language } = input;
  if (!isLanguage(language)) return { ok: false, message: `"${language}" is not a language tag such as es or pt-BR.` };
  const m = messagesNow();
  const existing = config.translations?.find((t) => t.language === language);
  if (input.into && language === config.site.language) return { ok: false, message: m.translate.isMain };
  // Replacing the text with a language the site already has as a translation would leave two of it.
  if (!input.into && existing) return { ok: false, message: m.languages.exists };
  if (input.into && !existing && (config.translations?.length ?? 0) >= MAX_LANGUAGES)
    return { ok: false, message: m.languages.full };
  // As a language, only the texts with no translation yet are sent; the rest keep what they have.
  const have = (text: string) => !!existing && Object.hasOwn(existing.texts, text);
  const list = chunks(config, input.name, input.into ? have : undefined);
  const system = `You translate the text of a person's portfolio page into ${languageName(language)} (${language}).
You get a JSON object of texts by key. Return the same keys, every one and no other, each with its text translated.
Keep the names of people, companies, schools, products and technologies as they are written.
Keep **bold**, *italic*, ==accent colour== and [text](link) marks, and keep every link exactly as it is; translate only the words.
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
    const tm = m.translate;
    if (!short.ok)
      return {
        ok: false,
        message: fill(tm.stillLong, {
          list: over
            .map((k) => fill(tm.atMost, { place: placeOf(config, long.at[k]![0]!.path), max: maxOf(long, k) }))
            .join('; ')
        })
      };
    acc = short.proposal.proposed;
  }
  if (!input.into) return proposalFrom(config, { ...acc, site: { ...acc.site, language } });
  const sent = list.flatMap((c) => Object.values(c.at).flat());
  const proposed = withLanguage(config, language, { ...existing?.texts, ...readBack(acc, sent) });
  if (JSON.stringify(proposed) === JSON.stringify(config)) return { ok: false, message: m.translate.upToDate };
  return proposalFrom(config, proposed);
}

/** The most extra languages a site has (`translations` in the schema). */
export const MAX_LANGUAGES = 7;

/** Each sent text's translation, read from where it was written in `translated`. */
function readBack(translated: PortfolioConfig, sent: Entry[]): Record<string, string> {
  const out: [string, string][] = [];
  for (const { path, text } of sent) {
    let node: unknown = translated;
    for (const p of path) node = (node as Record<string | number, unknown>)[p];
    if (typeof node === 'string') out.push([text, node]);
  }
  // fromEntries defines own keys, so a text such as "__proto__" stays a plain key.
  return Object.fromEntries(out);
}

/**
 * The config with `language`'s texts set to `dict`, added at the end when it is new. Texts whose source is no
 * longer on the page (it was edited or removed) and empty translations are dropped.
 */
export function withLanguage(config: PortfolioConfig, language: string, dict: Record<string, string>): PortfolioConfig {
  const live = new Set(texts(config, true).flatMap((p) => p.entries.map((e) => e.text)));
  const kept = Object.fromEntries(Object.entries(dict).filter(([k, v]) => live.has(k) && v.trim() !== ''));
  const list = config.translations ?? [];
  const entry = { language, texts: kept };
  const next = list.some((t) => t.language === language)
    ? list.map((t) => (t.language === language ? entry : t))
    : [...list, entry];
  return { ...config, translations: next };
}
