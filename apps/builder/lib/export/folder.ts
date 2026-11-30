import { existsSync } from 'node:fs';
import { lstat, readdir, readFile, realpath } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { repoRoot } from '../settings';

// Export writes and deletes files on the person's disk, so the folder is checked here first, on its real
// path: links, junctions, `..` and letter case are resolved before any rule is applied.

/** The file an export leaves in its folder. A folder that is not empty must hold it. */
export const MARKER = '.portfolioforge-export';
/** A marker larger than this is not one an export wrote. */
const MARKER_MAX = 1_000_000;

export type Places = { platform: NodeJS.Platform; home: string; repo: string; env: NodeJS.ProcessEnv };
const here = (): Places => ({ platform: process.platform, home: homedir(), repo: repoRoot(), env: process.env });

/** What a marker holds: each file an export wrote, with the sha256 of what it wrote. */
export type Marker = Record<string, string>;

/** The marker in `dir`: null when there is none, or it is not a file, too large or not one an export wrote. */
export async function readMarker(dir: string): Promise<Marker | null> {
  const file = path.join(dir, MARKER);
  try {
    const info = await lstat(file);
    if (!info.isFile() || info.size > MARKER_MAX) return null;
    const data = JSON.parse(await readFile(file, 'utf8')) as { portfolioforge?: unknown; files?: unknown };
    if (data.portfolioforge !== 1 || !data.files || typeof data.files !== 'object' || Array.isArray(data.files))
      return null;
    return Object.fromEntries(
      Object.entries(data.files).filter(([, hash]) => typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash))
    );
  } catch {
    return null;
  }
}

/** The real path: the deepest part that exists, resolved, with the rest added. */
// fs/promises realpath is the system one (it resolves junctions and letter case), like realpathSync.native.
export async function real(p: string, platform: NodeJS.Platform = process.platform): Promise<string> {
  const rest: string[] = [];
  for (let at = path.resolve(/*turbopackIgnore: true*/ p); ; at = path.dirname(at)) {
    try {
      let found = await realpath(at);
      // A long path the system names in its own way: back to the usual form. A share stays `\\`, and is refused.
      if (platform === 'win32') found = found.replace(/^\\\\\?\\UNC\\/i, '\\\\').replace(/^\\\\\?\\/, '');
      return path.join(found, ...rest.reverse());
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if ((code !== 'ENOENT' && code !== 'ENOTDIR') || path.dirname(at) === at) throw error;
      rest.push(path.basename(at));
    }
  }
}

/**
 * The main checkout of the repo at `root`: `root` itself, or, when `root` is a git worktree (its `.git` is a
 * file naming `<main>/.git/worktrees/<name>`), the folder that holds the shared `.git`. Read from the files
 * git writes; no git program runs.
 */
export async function mainCheckout(root: string): Promise<string> {
  try {
    const dotGit = path.join(root, '.git');
    if (!(await lstat(dotGit)).isFile()) return root;
    const gitdir = /^gitdir:\s*(.+?)\s*$/m.exec(await readFile(dotGit, 'utf8'))?.[1];
    if (!gitdir) return root;
    const own = path.resolve(/*turbopackIgnore: true*/ root, gitdir);
    const common = (await readFile(path.join(own, 'commondir'), 'utf8').catch(() => '')).trim();
    return path.dirname(common ? path.resolve(/*turbopackIgnore: true*/ own, common) : path.dirname(path.dirname(own)));
  } catch {
    return root;
  }
}

const SYSTEM_POSIX = [
  '/bin',
  '/boot',
  '/dev',
  '/etc',
  '/lib',
  '/lib32',
  '/lib64',
  '/proc',
  '/run',
  '/sbin',
  '/snap',
  '/sys',
  '/usr',
  '/Applications',
  '/Library',
  '/System',
  '/private/etc'
];

function systemFolders({ platform, env }: Places): string[] {
  if (platform !== 'win32') return SYSTEM_POSIX;
  const drive = env.SystemDrive ?? 'C:';
  return [
    env.SystemRoot ?? `${drive}\\Windows`,
    env.ProgramFiles ?? `${drive}\\Program Files`,
    env['ProgramFiles(x86)'] ?? `${drive}\\Program Files (x86)`,
    env.ProgramData ?? `${drive}\\ProgramData`,
    `${drive}\\$Recycle.Bin`,
    `${drive}\\System Volume Information`
  ];
}

export type Folder = { ok: true; dir: string } | { ok: false; message: string };

/**
 * Whether Export may write to `dir`, and its real path. Refused: a relative, device or network path; a drive
 * root; a path with a `.git` folder in it; the home folder, a folder that holds it, and anything beside it
 * (other users' folders); the repo the builder runs from and its main checkout, anything that holds them and
 * anything in them, except that repo's own `export/`; anything in or under a pnpm workspace; system folders;
 * a file; and a folder that is not empty and holds no marker from an earlier export.
 */
export async function checkFolder(dir: string, places: Places = here()): Promise<Folder> {
  const { platform } = places;
  const win = platform === 'win32';
  const no = (why: string): Folder => ({ ok: false, message: `Export cannot write to ${dir}: ${why}` });
  if (!dir || !path.isAbsolute(dir)) return no('use a full path.');
  if (win && /^[\\/]{2}[?.][\\/]/.test(dir) && !/^[\\/]{2}\?[\\/]UNC[\\/]/i.test(dir))
    return no('it is a device path.');
  // A share, an admin share (`\\localhost\c$`) or `\\?\UNC\`: another place than it looks like.
  if (win && /^[\\/]{2}/.test(dir)) return no('it is a network path. Use a folder on a drive of this computer.');
  // Windows drops a trailing dot or space when it reads a name, but a new folder keeps it, and then Explorer
  // cannot open or delete it. The same rule as safePath.
  if (
    win &&
    path
      .resolve(/*turbopackIgnore: true*/ dir)
      .split(/[\\/]/)
      .some((part) => /[. ]$/.test(part))
  )
    return no('a folder name in it ends in a dot or a space.');
  let at: string;
  let home: string;
  let repo: string;
  let main: string;
  let system: string[];
  try {
    [at, home, repo] = await Promise.all([
      real(dir, platform),
      real(places.home, platform),
      real(places.repo, platform)
    ]);
    main = await real(await mainCheckout(repo), platform);
    system = await Promise.all(systemFolders(places).map((s) => real(s, platform).catch(() => s)));
  } catch {
    return no('the folder could not be read.');
  }
  if (win && /^[\\/]{2}/.test(at)) return no('it is on a network share. Use a folder on a drive of this computer.');
  const norm = (p: string) => {
    const r = path.resolve(/*turbopackIgnore: true*/ p);
    return win ? r.toLowerCase() : r;
  };
  /** `p` is `base` or inside it. */
  const within = (p: string, base: string) => {
    const rel = path.relative(norm(base), norm(p));
    // `..name` is a folder inside `base`; only `..` itself or `../…` leaves it.
    return rel === '' || (rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel));
  };
  if (path.parse(at).root.replace(/[\\/]+$/, '') === at.replace(/[\\/]+$/, '')) return no('it is a drive root.');
  if (at.split(/[\\/]/).some((part) => part.toLowerCase() === '.git')) return no('it is in a .git folder.');
  if (within(home, at)) return no('it is your home folder, or holds it.');
  // Beside home: `C:\Users\Public`, other users. Not when home sits at a root (`/root`): then that is everything.
  const users = path.dirname(home);
  if (path.dirname(users) !== users && within(at, users) && !within(at, home))
    return no('it is beside your home folder, not in it.');
  if (system.some((s) => within(at, s))) return no('it is a system folder.');
  // The repo's own export folder is the one place in a repo an export may go.
  if (!within(at, path.join(repo, 'export'))) {
    for (const r of new Set([repo, main])) {
      if (within(r, at)) return no('it is the PortfolioForge repo, or holds it.');
      if (within(at, r))
        return no('it is inside the PortfolioForge repo. Use its export folder, or a folder outside the repo.');
    }
    for (let up = at; ; up = path.dirname(up)) {
      if (existsSync(path.join(up, 'pnpm-workspace.yaml'))) return no('it is inside a code project (pnpm workspace).');
      if (path.dirname(up) === up) break;
    }
    // A git repo above it: the site would land in that project's files. Not the folder's own `.git` (Publish
    // makes one), and not from the home folder up (a dotfiles repo there holds every folder of the person).
    for (let up = path.dirname(at); path.dirname(up) !== up && !within(home, up); up = path.dirname(up))
      if (existsSync(path.join(up, '.git'))) return no('it is inside a git repo. Use a folder outside any repo.');
  }

  let entries: string[];
  try {
    const info = await lstat(at);
    if (!info.isDirectory()) return no('it is not a folder.');
    entries = await readdir(at);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { ok: true, dir: at };
    return no('the folder could not be read.');
  }
  if (entries.length && !(await readMarker(at)))
    return no(`it is not empty and holds no earlier export (no valid ${MARKER} file). Pick an empty folder.`);
  return { ok: true, dir: at };
}
