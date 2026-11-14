import { lstat, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

// On Windows a program still running when the builder is closed is not stopped (SECURITY.md), so its run folder
// (`pf-ai-*`, cli.ts) is left in the temp folder. The builder deletes such folders when it starts.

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
        if (s?.isDirectory() && s.mtimeMs < before)
          await rm(p, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }).catch(() => undefined);
      })
  );
}

/** At the builder's start: the temp folder, not awaited, so the start does not wait for it. */
export const sweepAtStart = () => void sweepStale(tmpdir(), Date.now() - STALE_MS);
