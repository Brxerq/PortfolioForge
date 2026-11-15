import { z } from 'zod';

/**
 * A link a visitor can follow. Only https:, mailto:, tel: and in-page anchors (#id).
 * Anything else (javascript:, data:, protocol-relative //host, leading spaces) is rejected.
 */
export function isSafeHref(value: string): boolean {
  if (/^#[a-z][a-z0-9-]*$/.test(value)) return true;
  // No spaces or control characters anywhere: browsers strip some of them, which can hide a scheme.
  if (/\s/.test(value) || [...value].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)) return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol === 'https:') return value.toLowerCase().startsWith('https://') && url.hostname.length > 0;
  return url.protocol === 'mailto:' || url.protocol === 'tel:';
}

export const Href = z
  .string()
  .max(2048)
  .refine(isSafeHref, { message: 'Use an https:, mailto: or tel: link, or #section' });

/** A colour the user typed: #rgb or #rrggbb only, so it can be written into CSS safely. */
export const HexColor = z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, { message: 'Use a hex colour like #1a2b3c' });

/** An id for a built-in picture ("builtin:pixel-dev") or a key in `config.assets`. */
export const AssetId = z.string().regex(/^(builtin:)?[a-z0-9][a-z0-9-]{0,63}$/, {
  message: 'Use lowercase letters, numbers and dashes'
});

export const ImageRef = z.strictObject({ asset: AssetId });
export type ImageRef = z.infer<typeof ImageRef>;

export const Slug = z
  .string()
  .regex(/^[a-z][a-z0-9-]{0,47}$/, { message: 'Use lowercase letters, numbers and dashes' });

/** True for a real calendar date written as YYYY-MM or YYYY-MM-DD: no month 13, no 31 February. */
export function isRealDate(value: string): boolean {
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || m > 12) return false;
  if (d === undefined) return true;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/**
 * The site address as every page link is built on: no query, no `#` part and no slash at the end, or ''.
 * `https://u.github.io/repo/?x=1#top` gives `https://u.github.io/repo`.
 */
export function siteAddress(url: string | undefined): string {
  if (!url) return '';
  try {
    const u = new URL(url);
    return `${u.origin}${u.pathname}`.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

/**
 * The bio grammar, for every place that reads it (the site, the GitHub README): `**bold**` (group 1),
 * `*italic*` (group 2) and `[words](link)` (groups 3 and 4). Everything else is plain text.
 */
export const RICH_TOKEN = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
