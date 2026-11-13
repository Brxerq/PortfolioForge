import type { ColorToken, ColorTokens } from './types';

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * A colour as a file outside the page needs it: `var(--accent)` becomes the palette's hex, since a
 * downloaded file has no CSS variables. Throws for anything that is not a hex colour in the end.
 */
export function tokenHex(value: string, tokens: ColorTokens): string {
  const token = /^var\(--([a-z0-9-]+)\)$/.exec(value)?.[1];
  const hex = token ? tokens[token as ColorToken] : value;
  if (!hex || !/^#[0-9a-f]{3,8}$/i.test(hex)) throw new Error(`No hex colour for "${value}"`);
  return hex;
}

/** A standalone .svg file. It gets a size in pixels (at least 512 wide), so a 16 by 16 picture does not import tiny. */
export function svgFile(o: { width: number; height: number; title: string; pixel: boolean; body: string }): string {
  const scale = Math.max(1, Math.ceil(512 / o.width));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.width} ${o.height}" width="${o.width * scale}" height="${o.height * scale}"` +
    `${o.pixel ? ' shape-rendering="crispEdges"' : ''}><title>${escapeXml(o.title)}</title>${o.body}</svg>`
  );
}
