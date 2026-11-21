import { strToU8, zipSync, type Zippable } from 'fflate';

/**
 * A zip file from a map of path to content. Paths use `/` and stay inside the zip: no absolute path, no `..`.
 * Every entry gets the same fixed date, so the same files always give the same bytes.
 */
export function zipFiles(files: Record<string, string | Uint8Array>): Uint8Array {
  const entries: Zippable = {};
  for (const [name, data] of Object.entries(files)) {
    if (!name || name.startsWith('/') || name.includes('\\') || name.split('/').includes('..'))
      throw new Error(`Bad path in zip: ${name}`);
    const bytes = typeof data === 'string' ? strToU8(data) : data;
    // A big file is a video or a picture, packed already: deflating it again holds the builder for seconds.
    entries[name] = bytes.length > 1_000_000 ? [bytes, { level: 0 }] : bytes;
  }
  return zipSync(entries, { mtime: new Date(2026, 0, 1) });
}
