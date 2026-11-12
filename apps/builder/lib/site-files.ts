import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

/** The site folder this builder writes to. Tests point PF_SITE_DIR at a temp folder. */
export const siteDir = () =>
  path.resolve(/*turbopackIgnore: true*/ process.env.PF_SITE_DIR ?? path.join(process.cwd(), '..', 'site'));
export const configFile = () => path.join(siteDir(), 'portfolio.config.json');
export const uploadsDir = () => path.join(siteDir(), 'public', 'uploads');

export const NAME = /^[a-f0-9]{16}\.(webp|png|jpg|gif)$/;

export const hashName = (bytes: Uint8Array, ext: string) =>
  `${createHash('sha256').update(bytes).digest('hex').slice(0, 16)}.${ext}`;

/** Write to a side file, then rename, so a crash never leaves half a file. */
export async function writeAtomic(file: string, data: string | Uint8Array) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, file);
}

export const readText = (file: string) => readFile(file, 'utf8');
export const readBytes = (file: string) => readFile(file);
