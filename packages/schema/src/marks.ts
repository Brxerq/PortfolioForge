// No zod here: the page's own code (client components too) reads these without loading the schema.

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

/** An https:// link, in any case of the scheme as `isSafeHref` takes it: opens in a new tab, the README keeps it. */
export const isHttps = (href: string | undefined): boolean => href?.slice(0, 8).toLowerCase() === 'https://';

/**
 * The inline marks, for every place that reads them (the site, the GitHub README): `**bold**` (group 1),
 * `*italic*` (group 2), `[words](link)` (groups 3 and 4) and `==accent colour==` (group 5). Marks nest
 * (`**==fast== apps**`). No space just inside a mark, so `2 * 3 * 4` and `a == b` stay plain text.
 * Everything else is plain text. The bio and the custom section take all four; text described with `MARKS`
 * takes all but the link (it may sit inside a link already).
 */
export const RICH_TOKEN =
  /\*\*([^\s*](?:.*?[^\s*])??)\*\*|\*([^\s*](?:.*?[^\s*])??)\*|\[([^\]]+)\]\(([^)\s]+)\)|==([^\s=](?:.*?[^\s=])??)==/g;

/** The description of a text field that takes marks: the JSON Schema, the builder's hint and the AI read it. */
export const MARKS = 'Allows **bold**, *italic* and ==accent colour==.';
/** The description of the bio and the custom section's text, which take a link too. */
export const MARKS_LINK = 'Allows **bold**, *italic*, ==accent colour== and [link](https://…).';

/**
 * The words of a marked text without the marks, for a place that cannot draw them (alt text, a label, meta,
 * a file). With `links`, a `[words](link)` gives its words too (the bio).
 */
export function plain(text: string, links = false): string {
  return text.replace(
    RICH_TOKEN,
    (all, bold?: string, italic?: string, words?: string, _href?: string, accent?: string) => {
      const inner = bold ?? italic ?? accent;
      return inner !== undefined ? plain(inner, links) : links ? words! : all;
    }
  );
}
