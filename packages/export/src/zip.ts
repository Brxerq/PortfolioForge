import { strToU8, zipSync } from 'fflate';

/**
 * A zip file from a map of path to content. Paths use `/` and stay inside the zip: no absolute path, no `..`.
 * Every entry gets the same fixed date, so the same files always give the same bytes.
 */
export function zipFiles(files: Record<string, string | Uint8Array>): Uint8Array {
  const entries: Record<string, Uint8Array> = {};
  for (const [name, data] of Object.entries(files)) {
    if (!name || name.startsWith('/') || name.includes('\\') || name.split('/').includes('..'))
      throw new Error(`Bad path in zip: ${name}`);
    entries[name] = typeof data === 'string' ? strToU8(data) : data;
  }
  return zipSync(entries, { mtime: new Date(2026, 0, 1) });
}
