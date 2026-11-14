import { createHash, randomBytes } from 'node:crypto';
import { lstat, mkdir, readdir, readFile, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { checkFolder, MARKER, readMarker, type Marker, type Places } from './folder';

// Writes an export into a folder `checkFolder` passed. The marker lists every file an export wrote, with the
// sha256 of what it wrote. A later export replaces those and deletes the ones it no longer writes, but only
// while each still holds what the export wrote: a file the person changed is kept. Nothing else in the folder
// is touched, never a `.git` folder or anything in it, never through a link, junction or hard link.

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

export const sha256 = (data: Uint8Array | string) => createHash('sha256').update(data).digest('hex');

/** The marker's text for files (path to content) or a marker (path to hash). */
export const markerText = (files: Record<string, Uint8Array | string> | Marker, hashed = false) => {
  const list = Object.fromEntries(
    Object.keys(files)
      .sort()
      .map((p) => [p, hashed ? (files[p] as string) : sha256(files[p]!)])
  );
  return JSON.stringify({ portfolioforge: 1, files: list }, null, 2) + '\n';
};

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

/** Refuses when the folder or a folder above it is a link. */
async function noLinkAbove(dir: string) {
  for (let at = dir; ; at = path.dirname(at)) {
    const info = await lstat(at).catch(() => null);
    if (info?.isSymbolicLink())
      throw new Error(`The export folder ${dir} changed while the site was built. Export again.`);
    if (path.dirname(at) === at) return;
  }
}

/** A new file beside the old one, then a rename: a hard link to the old file keeps the old content. */
async function put(file: string, data: Uint8Array | string) {
  const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`;
  try {
    await writeFile(tmp, data, { flag: 'wx' });
    await rename(tmp, file);
  } catch (error) {
    await rm(tmp, { force: true });
    throw error;
  }
}

/**
 * Removes the temp files `put` leaves when an export stops between write and rename: only files named exactly
 * `<name>.<8 hex>.tmp` beside a file in `listed`, and never through a link.
 */
async function dropTemps(root: string, listed: string[]) {
  const byDir = new Map<string, Set<string>>();
  for (const p of listed) {
    const d = path.posix.dirname(p);
    byDir.set(d, (byDir.get(d) ?? new Set()).add(path.posix.basename(p)));
  }
  for (const [d, names] of byDir) {
    const entries = await readdir(path.join(root, ...d.split('/'))).catch(() => [] as string[]);
    for (const entry of entries) {
      const name = /^(.+)\.[0-9a-f]{8}\.tmp$/.exec(entry)?.[1];
      const rel = d === '.' ? entry : `${d}/${entry}`;
      if (!name || !names.has(name) || !safePath(rel)) continue;
      // A link above it, or a folder by that name: not one `put` left, so it stays.
      if (
        !(await noLinks(root, rel).then(
          () => true,
          () => false
        ))
      )
        continue;
      await rm(path.join(root, ...rel.split('/')), { force: true });
    }
  }
}

/**
 * Whether a file on disk still holds what the export wrote (its sha256 is `want`), or null when it is not there.
 * A file that is there but cannot be read counts as changed, so it is kept.
 */
async function asWritten(file: string, want: string | undefined): Promise<boolean | null> {
  let data: Buffer;
  try {
    data = await readFile(file);
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'ENOENT' ? null : false;
  }
  if (sha256(data) === want) return true;
  // A git clone with core.autocrlf (the Git for Windows default) turns LF into CRLF: only that may differ, and
  // only in a text file (no NUL byte).
  return (
    !data.includes(0) &&
    data.includes('\r\n') &&
    sha256(Buffer.from(data.toString('latin1').replace(/\r\n/g, '\n'), 'latin1')) === want
  );
}

/**
 * Writes `files` (path to content) into the folder `dir` names, for `part`. The folder is checked again here,
 * right before the first write, and must be the same real folder `expected` names (the one checked before the
 * build). Returns the files it kept because the person changed them (or put them there), so it did not
 * replace or delete them.
 */
export async function writeExport(
  dir: string,
  files: Record<string, Uint8Array | string>,
  part: Part,
  places?: Places,
  expected?: string
): Promise<{ dir: string; kept: string[] }> {
  const names = Object.keys(files);
  const bad = names.find((p) => !safePath(p) || !owns(part, p));
  if (bad !== undefined) throw new Error(`An export may not write ${bad}.`);
  const folder = await checkFolder(dir, places);
  if (!folder.ok) throw new Error(folder.message.replace(/^Export cannot write to/, 'The export folder changed:'));
  if (expected !== undefined && folder.dir !== expected)
    throw new Error(`The export folder ${dir} changed while the site was built. Export again.`);
  const root = folder.dir;
  await noLinkAbove(root);
  await mkdir(root, { recursive: true });
  await noLinkAbove(root);
  await noLinks(root, MARKER);
  const old: Marker = Object.fromEntries(Object.entries((await readMarker(root)) ?? {}).filter(([p]) => safePath(p)));
  await dropTemps(root, [MARKER, ...Object.keys(old)]);
  const at = (p: string) => path.join(root, ...p.split('/'));
  const kept: string[] = [];
  const next: Marker = Object.fromEntries(Object.entries(old).filter(([p]) => !owns(part, p)));

  // First the marker: the old files as they were, and the new ones. A run that stops leaves a folder the next
  // export accepts, and a file it did not get to is at worst kept as if the person had changed it.
  await put(
    path.join(root, MARKER),
    markerText({ ...Object.fromEntries(names.map((p) => [p, sha256(files[p]!)])), ...old }, true)
  );
  for (const name of names) {
    await noLinks(root, name);
    // There already, and not as an export wrote it: the person's own file stays.
    if ((await asWritten(at(name), old[name])) === false) {
      kept.push(name);
      if (old[name]) next[name] = old[name]!;
      continue;
    }
    await mkdir(path.dirname(at(name)), { recursive: true });
    await put(at(name), files[name]!);
    next[name] = sha256(files[name]!);
  }
  const stale = Object.keys(old).filter((p) => owns(part, p) && !(p in files));
  for (const name of stale) {
    await noLinks(root, name);
    const same = await asWritten(at(name), old[name]);
    if (same === null) continue;
    if (!same) {
      kept.push(name);
      next[name] = old[name]!;
      continue;
    }
    await rm(at(name), { force: true });
    // Folders the stale file leaves empty go too; one that still holds anything stays.
    for (let sub = path.posix.dirname(name); sub !== '.'; sub = path.posix.dirname(sub))
      if (
        !(await rmdir(at(sub)).then(
          () => true,
          () => false
        ))
      )
        break;
  }
  await put(path.join(root, MARKER), markerText(next, true));
  return { dir: root, kept: kept.sort() };
}
