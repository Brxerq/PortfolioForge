import { lstat, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { runsDir } from './cli';

// A program still running when the builder is closed some other way than Ctrl+C is not always stopped
// (SECURITY.md), so its run folder (`pf-ai-*`, cli.ts) is left behind: in the temp folder on Windows, in
// ~/.cache/portfolioforge elsewhere (`runsDir`). The builder deletes such folders in both when it starts.

/**
 * A run lasts at most the 120 s time limit and a short grace, so a folder older than this before the start is
 * from no live run, not even one of another builder on this computer.
 */
export const STALE_MS = 10 * 60_000;

/**
 * Deletes the run folders (`pf-ai-` and 6 letters or digits) directly in `dir` last changed before `before` (ms). Only real folders: a file
 * or a link with that name is left. Never throws: a folder that cannot be deleted stays.
 */
export async function sweepStale(dir: string, before: number): Promise<void> {
  const names = await readdir(dir).catch(() => [] as string[]);
  await Promise.all(
    names
      // As mkdtemp names them: `pf-ai-` and 6 letters or digits. A folder someone named `pf-ai-notes` stays.
      .filter((n) => /^pf-ai-[A-Za-z0-9]{6}$/.test(n))
      .map(async (n) => {
        const p = path.join(dir, n);
        const s = await lstat(p).catch(() => null);
        // The folder's own mtime only, not what is inside: only an orphaned run of an earlier builder can be
        // that old, so nothing in it is still written to.
        if (s?.isDirectory() && s.mtimeMs < before)
          await rm(p, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }).catch(() => undefined);
      })
  );
}

/**
 * At the builder's start: the temp folder and the runs folder (the same one on Windows). Not awaited, so the
 * start does not wait for it. A link inside a folder is removed, never followed.
 */
export function sweepAtStart() {
  const before = Date.now() - STALE_MS;
  void runsDir()
    .catch(() => tmpdir())
    .then((runs) => Promise.all([...new Set([tmpdir(), runs])].map((dir) => sweepStale(dir, before))));
}
