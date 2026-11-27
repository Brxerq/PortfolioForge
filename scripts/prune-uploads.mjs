// After `next build` (pnpm build:site): drop from apps/site/out/uploads every builder upload the config does
// not use. The builder writes a picture to apps/site/public/uploads as soon as it is uploaded, so a tried and
// never saved one would ship. Only the build output is touched, never apps/site/public.
import { readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The names the builder gives uploads (NAME in apps/builder/lib/site-files.ts); other files are the person's own.
const NAME = /^[a-f0-9]{16}\.(webp|png|jpg|gif|pdf|mp4)$/;

/**
 * Removes from `uploads` (a built site's uploads folder) each builder upload the config does not list.
 * @param {{ assets?: Record<string, { path: string }>, site?: { cv?: { path: string } } }} config
 * @param {string} uploads
 */
export async function pruneUploads(config, uploads) {
  const keep = new Set(Object.values(config.assets ?? {}).map((a) => path.basename(a.path)));
  if (config.site?.cv?.path) keep.add(path.basename(config.site.cv.path));
  for (const file of await readdir(uploads).catch(() => []))
    if (NAME.test(file) && !keep.has(file)) await rm(path.join(uploads, file), { force: true });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const site = path.resolve(fileURLToPath(import.meta.url), '../../apps/site');
  const config = JSON.parse(await readFile(path.join(site, 'portfolio.config.json'), 'utf8'));
  await pruneUploads(config, path.join(site, 'out', 'uploads'));
}
