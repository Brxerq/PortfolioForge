import { z } from 'zod';
import { layoutsFor } from '@portfolioforge/engine';
import { Profile, SectionInstance, type PortfolioConfig, type ThemeId } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { updateSection } from '../../history';
import type { Scope, Target } from './types';

type Config = PortfolioConfig;
type Content = Record<string, unknown>;

const find = (config: Config, id?: string) => config.sections.find((s) => s.id === id);

/** Content only the builder fills (the real GitHub year): never sent to the AI, and kept as it was on write. */
const OWN: Partial<Record<string, string[]>> = { activity: ['github'] };
const withoutOwn = (kind: string | undefined, content: unknown) => {
  const keys = kind && OWN[kind];
  if (!keys || !content || typeof content !== 'object') return content;
  const out = { ...(content as Content) };
  for (const k of keys) delete out[k];
  return out;
};
const keepOwn = (kind: string | undefined, old: unknown, content: Content): Content => {
  const out = withoutOwn(kind, content) as Content;
  for (const k of (kind && OWN[kind]) || [])
    if (old && typeof old === 'object' && k in old) out[k] = (old as Content)[k];
  return out;
};
const defOf = (config: Config, id?: string) => registry[find(config, id)?.kind as keyof typeof registry];

/**
 * The profile fields a kind shows, which its own content does not hold. With `full` they ride along as `profile`,
 * so "a shorter headline" on the hero changes the profile.
 */
const SHOWS: Partial<Record<string, (keyof Config['profile'])[]>> = {
  hero: ['name', 'headline', 'flipHeadlines', 'bio', 'location', 'availability'],
  socials: ['socials'],
  contact: ['email', 'location']
};

/** The profile fields a section shows, for the consent line; empty when it shows none. */
export const profileShown = (config: Config, sectionId?: string) => SHOWS[find(config, sectionId)?.kind ?? ''] ?? [];

/** The key of the list a click picks one item of: the first list of objects in the content (`items`, `places`). */
export function listKey(schema: z.ZodType): string | undefined {
  if (!(schema instanceof z.ZodObject)) return undefined;
  return Object.entries(schema.shape as Record<string, z.ZodType>).find(
    ([, s]) => s instanceof z.ZodArray && s.element instanceof z.ZodObject
  )?.[0];
}

/** The picked item: the list key, the list, and its index (by `itemId` first), or null when it is not there. */
function picked(config: Config, { sectionId, item, itemId, group: pinned }: Target) {
  const s = find(config, sectionId);
  const def = defOf(config, sectionId);
  const key = def?.schema && listKey(def.schema);
  const list = key && s ? ((s.content as Content)[key] as unknown[]) : undefined;
  if (!s || !def || !key || !Array.isArray(list)) return null;
  // Skills show by group: the picked item stands for every item of its group. A pinned group stays that group,
  // even when a reply empties it.
  if (def.kind === 'skills' && pinned !== undefined) return { s, def, key, list, at: item ?? 0, group: pinned };
  const at = itemId
    ? list.findIndex((x) => (x as { id?: unknown }).id === itemId)
    : Number.isInteger(item) && item! >= 0 && item! < list.length
      ? item!
      : -1;
  if (at < 0) return null;
  const group = def.kind === 'skills' ? (list[at] as { group: string }).group : undefined;
  return { s, def, key, list, at, group };
}

/** A section's style with its own colour set, or taken off when `accent` is empty. */
function withAccent(style: SectionInstance['style'], accent: string): SectionInstance['style'] {
  const next = { ...style, accent: accent || undefined };
  if (!accent) delete next.accent;
  return Object.keys(next).length ? next : undefined;
}

const withItem = (t: Target) => t.item !== undefined || t.itemId !== undefined;

type Def = NonNullable<(typeof registry)[keyof typeof registry]>;
const KINDS = Object.keys(registry) as [string, ...string[]];

/** How words are styled, for every request on a section or one item of it. */
const MARKS_RULE =
  'Bold, italic or coloured words ("make Acme Labs bold"): only in a field whose line says it allows marks. Wrap the words: **bold**, *italic*, ==accent colour==. Marks nest (**==word==**) and have no space just inside them. Change nothing else of the text. A field that does not allow marks stays plain: say so in note and offer the nearest field that does. There is no font size, font or animation for single words.';

/**
 * A kind's content with its layout (`sectionLayout`, one the theme offers: `layoutsFor`) and title (`sectionTitle`)
 * beside the content fields.
 */
export function withLayout(def: Def, theme: ThemeId) {
  // The layout and title ride beside the content fields, so the content must be an object.
  if (!(def.schema instanceof z.ZodObject)) throw new Error(`The ${def.kind} schema is not an object.`);
  return def.schema.extend({
    sectionLayout: z
      .enum(Object.keys(layoutsFor(def, theme)) as [string, ...string[]])
      .optional()
      .describe('The layout of the section'),
    sectionTitle: SectionInstance.shape.title.describe('The section title; empty uses the default title')
  });
}

/** Asks for a section of another kind instead of an edit: it is filled in a second request (`proposeSection`). */
const NewSection = z
  .strictObject({
    kind: z.enum(KINDS).describe('The kind of the new section'),
    where: z
      .enum(['replace', 'after'])
      .describe("replace: it takes this section's place; after: it goes below this section, which stays")
  })
  .optional()
  .describe(
    'Only when the instruction asks for another kind of section or for a new section. Then return the other fields as they are now: the new section is filled in the next step.'
  );
export type NewSection = NonNullable<z.infer<typeof NewSection>>;

/** This section's own colour (`style.accent`), beside its content: a colour wish on a section changes only it. */
// One text, not a union with "": the providers' output schema keeps only a field's type.
const SectionAccent = z
  .string()
  .regex(/^(#([0-9a-f]{3}|[0-9a-f]{6}))?$/i, { message: 'Use a hex colour like #dc2626, or leave it empty' })
  .optional()
  .describe(
    "This section's own colour, a hex like #dc2626: its accent (title marks, links, icons, ==accent colour== words; in Studio the section's field). Only this section changes. Empty: the page's colours"
  );

/** Every kind with what it is for, for the prompt. */
const kindList = () =>
  Object.values(registry)
    .map((d) => `- ${d!.kind} (${d!.label})${d!.aiGuide ? `: ${d!.aiGuide}` : ''}`)
    .join('\n');

/**
 * One section (`target.sectionId`), checked with that section kind's schema. With `target.full` the value also
 * holds `sectionLayout` (its variant) and `sectionTitle` (empty: the default title) beside the content fields,
 * so a reply with the content alone still fits and keeps both; for a kind that shows profile fields, also
 * `profile` with those fields. With `target.item` the value is that one list item only (skills: `{ items }` of
 * its group), and `full` is not used.
 */
export const section: Scope = {
  id: 'section',
  label: 'one section',
  root: 'sections',
  schema: (config, target) => {
    const def = defOf(config, target.sectionId);
    if (!def?.schema) return null;
    if (withItem(target)) {
      const p = picked(config, target);
      if (!p) return null;
      if (p.group !== undefined) return def.schema;
      return ((def.schema as z.ZodObject).shape[p.key] as z.ZodArray<z.ZodType>).element;
    }
    if (!target.full) return def.schema;
    const shown = SHOWS[def.kind];
    return withLayout(def, config.look.theme).extend({
      newSection: NewSection,
      sectionAccent: SectionAccent,
      ...(shown && {
        profile: Profile.pick(
          Object.fromEntries(shown.map((k) => [k, true])) as Partial<Record<keyof Config['profile'], true>>
        )
          .optional()
          .describe('The profile fields this section shows; they show in other places too')
      })
    });
  },
  read: (config, target) => {
    const s = find(config, target.sectionId);
    if (withItem(target)) {
      const p = picked(config, target);
      if (!p) return undefined;
      return p.group === undefined
        ? p.list[p.at]
        : { items: p.list.filter((x) => (x as { group: string }).group === p.group) };
    }
    if (!s || !target.full) return withoutOwn(s?.kind, s?.content);
    const shown = SHOWS[s.kind];
    const profile =
      shown && Object.fromEntries(shown.flatMap((k) => (k in config.profile ? [[k, config.profile[k]]] : [])));
    return {
      ...(withoutOwn(s.kind, s.content) as object),
      sectionLayout: s.variant,
      sectionTitle: s.title ?? '',
      sectionAccent: s.style?.accent ?? '',
      ...(profile && { profile })
    };
  },
  write: (config, target, value) => {
    const { sectionId, full } = target;
    if (withItem(target)) {
      const p = picked(config, target);
      if (!p) return config;
      let list: unknown[];
      if (p.group === undefined) list = p.list.with(p.at, value);
      else {
        // The group's new items go where its first item was (or the picked place), and stay in that group:
        // shortcut: a reply cannot move a skill to another group; add a group field to the value if that is wanted.
        const inGroup = (x: unknown) => (x as { group: string }).group === p.group;
        const items = (value as { items: object[] }).items.map((x) => ({ ...x, group: p.group }));
        const first = p.list.findIndex(inGroup);
        const rest = p.list.filter((x) => !inGroup(x));
        const at = first >= 0 ? p.list.slice(0, first).filter((x) => !inGroup(x)).length : Math.min(p.at, rest.length);
        list = [...rest.slice(0, at), ...items, ...rest.slice(at)];
      }
      return updateSection(config, sectionId ?? '', { content: { ...(p.s.content as Content), [p.key]: list } });
    }
    const was = find(config, sectionId);
    if (!full)
      return updateSection(config, sectionId ?? '', { content: keepOwn(was?.kind, was?.content, value as Content) });
    // `newSection` is an ask for a second request, not a value: it is never written.
    const { sectionLayout, sectionTitle, sectionAccent, profile, ...content } = value as Content & {
      sectionLayout?: string;
      sectionTitle?: string;
      sectionAccent?: string;
      profile?: Partial<Config['profile']>;
    };
    delete content.newSection;
    const old = was;
    const next = updateSection(config, sectionId ?? '', {
      content: keepOwn(old?.kind, old?.content, content),
      variant: sectionLayout ?? old?.variant,
      title: sectionTitle === undefined ? old?.title : sectionTitle || undefined,
      // Left out keeps the colour; empty takes it off, and with it a style that holds nothing else.
      ...(sectionAccent !== undefined && { style: withAccent(old?.style, sectionAccent) })
    });
    const shown = old && SHOWS[old.kind];
    if (!profile || !shown) return next;
    const merged: Content = { ...next.profile };
    for (const k of shown)
      if (k in profile) merged[k] = profile[k];
      else delete merged[k];
    return { ...next, profile: merged as Config['profile'] };
  },
  guide: (config, target) => {
    const s = find(config, target.sectionId);
    const def = defOf(config, target.sectionId);
    if (!s || !def) return '';
    // Only the kind here: titles and group names are the person's text, so they stay fenced in the context and value.
    const name = `this section (${def.kind})`;
    const p = withItem(target) ? picked(config, target) : null;
    return [
      def.aiGuide && `What ${def.label} is for: ${def.aiGuide}`,
      p
        ? p.group !== undefined
          ? `You get only the skills of one group in ${name}. Change only these; the other groups stay as they are.`
          : `You get only item ${p.at + 1} of the list in ${name}. Change only this item; the other items stay as they are.`
        : `This is ${name}.`,
      MARKS_RULE,
      !p &&
        target.full &&
        'A colour wish for this section ("make it red", "make the header red" on the hero): set sectionAccent to that colour as a hex. It colours this section only, never the page. For a colour on some words ("make fast red"): wrap them in ==…== and set sectionAccent to that colour; say in note that the section\'s other accent parts take the colour too.',
      p &&
        'You cannot set a colour here: ==…== draws the words in the colour the section has. For another colour, say in note that the person can ask on the whole section.',
      !p &&
        target.full &&
        `When the instruction asks for what this kind cannot show (another kind of section, a chart, a new section), set newSection to the closest kind below instead of changing this one. You cannot make a new kind of section or layout: pick the closest one, and custom for free text. Never make up data about the person to fit a kind. The kinds:\n${kindList()}`
    ]
      .filter(Boolean)
      .join('\n');
  }
};
