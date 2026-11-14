import type { Json } from './json-schema';

/** Builder labels for config keys. A key with no entry is turned into words: "showEmail" becomes "Show email". */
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
  ogImage: 'Social image',
  id: 'ID',
  seed: 'Pattern',
  home: 'Your base',
  open: 'Open at first',
  side: 'Part-time',
  current: 'Still here',
  kind: 'Type',
  meta: 'Subtitle',
  page: 'Web page'
};
export const labelFor = (key: string) =>
  LABELS[key] ??
  key.charAt(0).toUpperCase() +
    key
      .slice(1)
      .replace(/([A-Z])/g, ' $1')
      .toLowerCase();

/** A path's last key in words, as the form labels it: "sections[2].content.tags[0]" is "Tags 1". */
export function pathLabel(path: string) {
  const [, key, at] = /([^.[\]]+)(?:\[(\d+)\])?$/.exec(path) ?? [];
  return key ? `${labelFor(key)}${at ? ` ${Number(at) + 1}` : ''}` : path;
}

export const LINK_KEYS = new Set(['href', 'link', 'page']);
// Input formats must be visible before the user gets them wrong.
export function hintFor(key: string, s: Json): string | undefined {
  if (LINK_KEYS.has(key)) return 'https://…, mailto:…, tel:… or #section';
  if (key === 'bio') return 'Use **bold**, *italic* and [link](https://…).';
  if (key === 'timeZone') return 'Like Europe/Berlin';
  if (key === 'url') return 'Your site address, like https://example.com. The social image needs it.';
  if (key === 'language' && s.pattern) return 'Like en or en-GB';
  if (key === 'seed') return 'Any number. Each one gives a different made-up pattern.';
  if (key === 'where') return 'Like Remote or On site';
  if (!s.pattern) return undefined;
  if (s.pattern.includes('|\\d{4}-\\d{2})')) return 'Like 2026-01-31 or 2026-01';
  if (s.pattern.includes('\\d{4}-\\d{2}-\\d{2}')) return 'Like 2026-01-31';
  if (s.pattern.includes('\\d{4}')) return 'Like 03.2024 or 2024';
  if (s.pattern.startsWith('^[a-z')) return 'Lowercase letters, numbers and dashes';
  return undefined;
}
