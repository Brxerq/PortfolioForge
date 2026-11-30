import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

/** The site folder this builder writes to. Tests point PF_SITE_DIR at a temp folder. */
export const siteDir = () =>
  path.resolve(/*turbopackIgnore: true*/ process.env.PF_SITE_DIR ?? path.join(process.cwd(), '..', 'site'));
/** The site folder as the builder names it to the person: the real path when PF_SITE_DIR moves it. */
export const siteFolder = () => (process.env.PF_SITE_DIR ? siteDir() : 'apps/site');
export const configFile = () => path.join(siteDir(), 'portfolio.config.json');
export const uploadsDir = () => path.join(siteDir(), 'public', 'uploads');

export const NAME = /^[a-f0-9]{16}\.(webp|png|jpg|gif|pdf|mp4)$/;

export const hashName = (bytes: Uint8Array, ext: string) =>
  `${createHash('sha256').update(bytes).digest('hex').slice(0, 16)}.${ext}`;

// One write at a time: on Windows two renames onto the same file at once fail with EPERM. On globalThis, as
// Next may load this module once per route, and every copy must wait in the same line.
const QUEUE = Symbol.for('portfolioforge.write-queue');
const writes = ((globalThis as Record<symbol, { queue: Promise<unknown> } | undefined>)[QUEUE] ??= {
  queue: Promise.resolve()
});

// Windows also refuses a rename or a read for a moment while another program has the file open (a reader,
// antivirus). A read that fails this way must not look like "no saved site".
const BUSY = new Set(['EPERM', 'EACCES', 'EBUSY']);
async function busyRetry<T>(run: () => Promise<T>): Promise<T> {
  for (let wait = 10; ; wait *= 2) {
    try {
      return await run();
    } catch (error) {
      // About 1.3 s in all, then give up.
      if (wait > 640 || !BUSY.has((error as NodeJS.ErrnoException).code ?? '')) throw error;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

/** Write to a side file, then rename, so a crash never leaves half a file. */
export function writeAtomic(file: string, data: string | Uint8Array, mode?: number): Promise<void> {
  const run = writes.queue.then(async () => {
    await mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`;
    try {
      // A write that fails half way (disk full) must not leave the side file behind either.
      // `mode` is set when the side file is made, so the file is never readable by others, not even briefly.
      await writeFile(tmp, data, { mode });
      await busyRetry(() => rename(tmp, file));
    } catch (error) {
      await rm(tmp, { force: true });
      throw error;
    }
  });
  writes.queue = run.catch(() => undefined);
  return run;
}

export const readText = (file: string) => busyRetry(() => readFile(file, 'utf8'));
export const readBytes = (file: string) => busyRetry(() => readFile(file));
