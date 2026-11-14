import { lstat, mkdir, readFile, rm, rmdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MARKER } from './folder';

// Writes an export into a folder `checkFolder` passed. The marker lists every file an export wrote; a
// later export replaces those and deletes the ones it no longer writes. Nothing else in the folder is
// touched, never a `.git` folder or anything in it, and never through a link or junction.

/** The folder "GitHub README" writes to, inside the export folder. Its files belong to that button. */
export const README_DIR = 'github-profile';

/** A path an export may write: relative, `/` only, no `..`, no `.git`, not the marker. */
export function safePath(p: unknown): p is string {
  if (typeof p !== 'string' || !p || p.length > 400 || p.startsWith('/') || /[\\:\0]/.test(p)) return false;
  const parts = p.split('/');
  // Windows drops a trailing dot or space, so `.git.` would be `.git` (and `..` ends in a dot too), and
  // `GIT~1` may be the short name of `.git`.
  return p !== MARKER && parts.every((s) => s && !/[. ]$|~\d/.test(s) && s.toLowerCase() !== '.git');
}

/** Which files a part owns: "GitHub README" owns `github-profile/`, the site export owns the rest. */
export type Part = 'site' | 'readme';
export const owns = (part: Part, p: string) =>
  (p === README_DIR || p.startsWith(`${README_DIR}/`)) === (part === 'readme');

async function readMarker(dir: string): Promise<string[]> {
  let text: string;
  try {
    text = await readFile(path.join(dir, MARKER), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
  let list: unknown;
  try {
    list = (JSON.parse(text) as { files?: unknown }).files;
  } catch {
    list = [];
  }
  // It is data from disk: only paths an export could have written count.
  return Array.isArray(list) ? list.filter(safePath) : [];
}

export const markerText = (files: Iterable<string>) =>
  JSON.stringify({ portfolioforge: 1, files: [...new Set(files)].sort() }, null, 2) + '\n';

/** Refuses a path whose folders (or itself) are a link or not what they should be. */
async function noLinks(dir: string, p: string) {
  const parts = p.split('/');
  let at = dir;
  for (const [i, part] of parts.entries()) {
    at = path.join(at, part);
    let info;
    try {
      info = await lstat(at);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
      throw error;
    }
    const last = i === parts.length - 1;
    if (info.isSymbolicLink())
      throw new Error(
        `The export folder has a link at ${parts.slice(0, i + 1).join('/')}. Remove it, then export again.`
      );
    if (last ? !info.isFile() : !info.isDirectory())
      throw new Error(
        `The export folder has ${parts.slice(0, i + 1).join('/')} in the way. Remove it, then export again.`
      );
  }
}

/**
 * Writes `files` (path to bytes) into `dir` for `part`. The marker is written first with the old and new
 * files, so a run that stops half way still leaves a folder the next export accepts.
 */
export async function writeExport(dir: string, files: Record<string, Uint8Array | string>, part: Part) {
  const names = Object.keys(files);
  const bad = names.find((p) => !safePath(p) || !owns(part, p));
  if (bad !== undefined) throw new Error(`An export may not write ${bad}.`);
  await mkdir(dir, { recursive: true });
  await noLinks(dir, MARKER);
  const old = await readMarker(dir);
  await writeFile(path.join(dir, MARKER), markerText([...old, ...names]));
  for (const name of names) {
    await noLinks(dir, name);
    const file = path.join(dir, ...name.split('/'));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, files[name]!);
  }
  const keep = new Set(names);
  const stale = old.filter((p) => owns(part, p) && !keep.has(p));
  for (const name of stale) {
    await noLinks(dir, name);
    await rm(path.join(dir, ...name.split('/')), { force: true });
    // Folders the stale file leaves empty go too; one that still holds anything stays.
    for (let sub = path.posix.dirname(name); sub !== '.'; sub = path.posix.dirname(sub))
      if (
        !(await rmdir(path.join(dir, ...sub.split('/'))).then(
          () => true,
          () => false
        ))
      )
        break;
  }
  await writeFile(path.join(dir, MARKER), markerText([...old.filter((p) => !owns(part, p)), ...names]));
}
