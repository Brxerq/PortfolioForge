/** The SVG side used when the file gives no size of its own. */
export const SVG_SIDE = 512;

const attr = (tag: string, name: string) =>
  new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i')
    .exec(tag)
    ?.slice(1)
    .find((v) => v !== undefined);

/**
 * The size an SVG file gives itself: `width` and `height` (no percent), else its `viewBox`, else a square.
 * Null when the file's root element is not `<svg>`: a page with an `<svg>` inside is not an SVG file.
 * Browser and server both use it; only the size is read, nothing in the file is run.
 */
export function svgSize(text: string): { width: number; height: number } | null {
  // `\s` also matches a byte order mark at the start.
  const root = /^\s*(?:<\?xml[^>]*\?>\s*)?(?:(?:<!--[\s\S]*?-->|<!DOCTYPE[^>]*>)\s*)*<svg\b([^>]*)>/i.exec(text)?.[1];
  if (root === undefined) return null;
  const length = (name: string) => {
    const v = attr(root, name)?.trim() ?? '';
    return /^[\d.]+(px)?$/.test(v) ? Number.parseFloat(v) || 0 : 0;
  };
  const box = (attr(root, 'viewBox') ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const [w, h] = length('width') && length('height') ? [length('width'), length('height')] : [box[2], box[3]];
  return w! > 0 && h! > 0 ? { width: w!, height: h! } : { width: SVG_SIDE, height: SVG_SIDE };
}
