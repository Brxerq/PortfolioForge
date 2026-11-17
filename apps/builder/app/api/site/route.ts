import { access, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { serializeConfig } from '@portfolioforge/schema';
import { readJson, send } from '../../../lib/body';
import { check, pruneAssets } from '../../../lib/check';
import { refuse } from '../../../lib/guard';
import { en } from '../../../lib/i18n/en';
import { configFile, NAME, readText, siteDir, siteFolder, uploadsDir, writeAtomic } from '../../../lib/site-files';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 2_000_000;

/** Reads the site's config so the builder can pick up where the last save stopped. */
export async function GET(req: Request) {
  const no = refuse(req);
  if (no) return no;
  let text: string;
  try {
    text = await readText(configFile());
  } catch (error) {
    // Only a missing file means "nothing saved yet". Any other failure is said as it is, so the builder
    // does not take a site it could not read for an empty one.
    const { code, message } = error as NodeJS.ErrnoException;
    return code === 'ENOENT'
      ? send({ error: 'No saved config yet' }, 404)
      : send({ error: `The saved config could not be read. ${message}` }, 500);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return send({ error: 'The saved config is not valid JSON' }, 422);
  }
  const { config, issues } = check(raw);
  return config ? send({ config, folder: siteFolder() }) : send({ issues }, 422);
}

/** Checks a config with the same rules as the site build, then writes it. */
export async function PUT(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const body = await readJson(req, MAX_BYTES);
  if ('refused' in body) return body.refused;
  const { config, issues } = check(body.value);
  if (!config) return send({ issues }, 422);
  const pruned = pruneAssets(config);
  let cv = false;
  if (pruned.site.cv) {
    try {
      await access(path.join(siteDir(), 'public', pruned.site.cv.path));
    } catch {
      cv = true;
    }
  }
  const missing: string[] = [];
  for (const [id, meta] of Object.entries(pruned.assets)) {
    try {
      await access(path.join(siteDir(), 'public', meta.path));
    } catch {
      missing.push(id);
    }
  }
  // `cv` and `missing` (picture ids) let the builder say it in its own language (lib/site-api.ts).
  if (cv || missing.length) {
    const list = [...(cv ? [en.cvFile.label] : []), ...missing].join(', ');
    return send({ error: en.bar.missingFiles.replace('{list}', list), cv, missing }, 422);
  }
  await writeAtomic(configFile(), serializeConfig(pruned));
  // Pictures the page no longer uses must not ship with it. Only files this builder named are touched.
  const keep = new Set(Object.values(pruned.assets).map((a) => path.basename(a.path)));
  if (pruned.site.cv) keep.add(path.basename(pruned.site.cv.path));
  for (const file of await readdir(uploadsDir()).catch(() => [] as string[]))
    if (NAME.test(file) && !keep.has(file)) await rm(path.join(uploadsDir(), file), { force: true });
  return send({ config: pruned, folder: siteFolder() });
}
