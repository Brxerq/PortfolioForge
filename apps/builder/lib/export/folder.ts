import { lstat, readdir, realpath } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { repoRoot } from '../settings';

// Export writes and deletes files on the person's disk, so the folder is checked here first, on its real
// path: links, junctions, `..` and letter case are resolved before any rule is applied.

/** The file an export leaves in its folder. A folder that is not empty must hold it. */
export const MARKER = '.portfolioforge-export';

export type Places = { platform: NodeJS.Platform; home: string; repo: string; env: NodeJS.ProcessEnv };
const here = (): Places => ({ platform: process.platform, home: homedir(), repo: repoRoot(), env: process.env });

/** The real path: the deepest part that exists, resolved, with the rest added. */
// fs/promises realpath is the system one (it resolves junctions and letter case), like realpathSync.native.
async function real(p: string, platform: NodeJS.Platform): Promise<string> {
  const rest: string[] = [];
  for (let at = path.resolve(/*turbopackIgnore: true*/ p); ; at = path.dirname(at)) {
    try {
      let found = await realpath(at);
      // A long path or a share the system names in its own way: back to the usual form.
      if (platform === 'win32') found = found.replace(/^\\\\\?\\UNC\\/i, '\\\\').replace(/^\\\\\?\\/, '');
      return path.join(found, ...rest.reverse());
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if ((code !== 'ENOENT' && code !== 'ENOTDIR') || path.dirname(at) === at) throw error;
      rest.push(path.basename(at));
    }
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
 * Whether Export may write to `dir`, and its real path. Refused: a relative or device path, a drive or share
 * root, the home folder, a folder that holds the home folder or the repo, the repo and anything in it except
 * its `export/` folder, system folders, a file, and a folder that is not empty and holds no earlier export.
 */
export async function checkFolder(dir: string, places: Places = here()): Promise<Folder> {
  const { platform } = places;
  const no = (why: string): Folder => ({ ok: false, message: `Export cannot write to ${dir}: ${why}` });
  if (!dir || !path.isAbsolute(dir)) return no('use a full path.');
  if (platform === 'win32' && /^[\\/]{2}[?.][\\/]/.test(dir)) return no('it is a device path.');
  let at: string;
  let home: string;
  let repo: string;
  try {
    [at, home, repo] = await Promise.all([
      real(dir, platform),
      real(places.home, platform),
      real(places.repo, platform)
    ]);
  } catch {
    return no('the folder could not be read.');
  }
  const norm = (p: string) => {
    const r = path.resolve(/*turbopackIgnore: true*/ p);
    return platform === 'win32' ? r.toLowerCase() : r;
  };
  /** `p` is `base` or inside it. */
  const within = (p: string, base: string) => {
    const rel = path.relative(norm(base), norm(p));
    return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
  };
  if (path.parse(at).root.replace(/[\\/]+$/, '') === at.replace(/[\\/]+$/, ''))
    return no('it is a drive or share root.');
  if (within(home, at)) return no('it is your home folder, or holds it.');
  if (within(repo, at)) return no('it is the PortfolioForge repo, or holds it.');
  if (within(at, repo) && !within(at, path.join(repo, 'export')))
    return no('it is inside the PortfolioForge repo. Use its export folder, or a folder outside the repo.');
  if (systemFolders(places).some((s) => within(at, s))) return no('it is a system folder.');

  let entries: string[];
  try {
    const info = await lstat(at);
    if (!info.isDirectory()) return no('it is not a folder.');
    entries = await readdir(at);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { ok: true, dir: at };
    return no('the folder could not be read.');
  }
  if (entries.length && !entries.includes(MARKER))
    return no(`it is not empty and holds no earlier export (no ${MARKER} file). Pick an empty folder.`);
  return { ok: true, dir: at };
}
