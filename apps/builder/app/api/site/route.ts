import { access, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { serializeConfig } from '@portfolioforge/schema';
import { check, pruneAssets } from '../../../lib/check';
import { refuse } from '../../../lib/guard';
import { configFile, NAME, readText, siteDir, uploadsDir, writeAtomic } from '../../../lib/site-files';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 2_000_000;

const send = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Reads the site's config so the builder can pick up where the last save stopped. */
export async function GET(req: Request) {
  const no = refuse(req);
  if (no) return no;
  let text: string;
  try {
    text = await readText(configFile());
  } catch {
    return send({ error: 'No saved config yet' }, 404);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return send({ error: 'The saved config is not valid JSON' }, 422);
  }
  const { config, issues } = check(raw);
  return config ? send({ config }) : send({ issues }, 422);
}

/** Checks a config with the same rules as the site build, then writes it. */
export async function PUT(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const text = await req.text();
  if (text.length > MAX_BYTES) return send({ error: 'Too large' }, 413);
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return send({ error: 'Not valid JSON' }, 400);
  }
  const { config, issues } = check(raw);
  if (!config) return send({ issues }, 422);
  const pruned = pruneAssets(config);
  const missing: string[] = [];
  for (const [id, meta] of Object.entries(pruned.assets)) {
    try {
      await access(path.join(siteDir(), 'public', meta.path));
    } catch {
      missing.push(id);
    }
  }
  if (missing.length) return send({ error: `Missing image files: ${missing.join(', ')}` }, 422);
  await writeAtomic(configFile(), serializeConfig(pruned));
  // Pictures the page no longer uses must not ship with it. Only files this builder named are touched.
  const keep = new Set(Object.values(pruned.assets).map((a) => path.basename(a.path)));
  for (const file of await readdir(uploadsDir()).catch(() => [] as string[]))
    if (NAME.test(file) && !keep.has(file)) await rm(path.join(uploadsDir(), file), { force: true });
  return send({ config: pruned });
}
