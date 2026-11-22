import { MARKS, MARKS_LINK } from '@portfolioforge/schema';
import { messagesNow } from './i18n';
import type { Json } from './json-schema';

/**
 * Builder labels for config keys, in the builder's language (`lib/i18n`, `labels`). A key with no entry is turned
 * into words: "showEmail" becomes "Show email". The section's own "Layout" picker sits above `layout`, so that one
 * is "Arrangement": it arranges the pictures.
 */
export const labelFor = (key: string, m = messagesNow()) =>
  m.labels[key] ??
  key.charAt(0).toUpperCase() +
    key
      .slice(1)
      .replace(/([A-Z])/g, ' $1')
      .toLowerCase();

/** A path's last key in words, as the form labels it: "sections[2].content.tags[0]" is "Tags 1". */
export function pathLabel(path: string) {
  const [, key, at] = LAST_KEY.exec(path) ?? [];
  return key ? `${labelFor(key)}${at ? ` ${Number(at) + 1}` : ''}` : path;
}
const LAST_KEY = /([^.[\]]+)(?:\[(\d+)\])?$/;

/**
 * True when a path ends in a config key with a name, not in a list item's id ("items.paper-trail"). `at`, the
 * change's steps, tells an id from a key of the same name (a section "runner" and the game "runner").
 */
export const hasLabel = (path: string, at?: readonly unknown[]) =>
  typeof at?.at(-1) !== 'object' && Object.hasOwn(messagesNow().labels, LAST_KEY.exec(path)?.[1] ?? '');

export const LINK_KEYS = new Set(['href', 'link', 'page']);
// Input formats must be visible before the user gets them wrong.
export function hintFor(key: string, s: Json): string | undefined {
  const h = messagesNow().hints;
  // The video section's link (`VIDEO_LINK` in packages/sections/src/video/schema.ts) takes only YouTube or Vimeo.
  if (key === 'link' && s.description === 'A YouTube or Vimeo address.') return h.videoLink;
  if (LINK_KEYS.has(key)) return h.link;
  if (key === 'bio' || s.description?.endsWith(MARKS_LINK)) return h.bio;
  if (s.description === MARKS) return h.marks;
  if (key === 'timeZone') return h.timeZone;
  if (key === 'url') return h.url;
  if (key === 'language' && s.pattern) return h.language;
  if (key === 'seed') return h.seed;
  if (key === 'where') return h.where;
  if (key === 'action') return h.https;
  if (key === 'prompt') return h.prompt;
  if (key === 'body') return h.body;
  if (key === 'user') return h.githubUser;
  if (key === 'category') return h.category;
  if (key === 'levels') return h.levels;
  if (!s.pattern) return undefined;
  if (s.pattern.includes('|\\d{4}-\\d{2})')) return h.dateOrMonth;
  if (s.pattern.includes('\\d{4}-\\d{2}-\\d{2}')) return h.date;
  if (s.pattern.includes('\\d{4}')) return h.year;
  if (s.pattern.startsWith('^[a-z')) return h.slug;
  if (s.pattern.endsWith('\\.pdf$')) return h.pdf;
  return undefined;
}
