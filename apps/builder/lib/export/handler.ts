import path from 'node:path';
import { profileReadme, siteExtras, zipFiles } from '@portfolioforge/export';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { readJson, send } from '../body';
import { check } from '../check';
import { exportDir, readSettings } from '../settings';
import { configFile, readText } from '../site-files';
import { realBuild, tooBig, type Build } from './build';
import { basePathOf, buildProblem } from './check-build';
import { checkFolder, MARKER, type Places } from './folder';
import { markerText, owns, README_DIR, safePath, writeExport } from './write';

const MAX_BYTES = 1_000;

/** What a press asks for: the site into the folder, the same files as a zip, or the GitHub profile README. */
export type What = 'site' | 'zip' | 'readme';
const WHATS: What[] = ['site', 'zip', 'readme'];

// On globalThis: Next may load this module once per route (Export, Publish, Vercel), and they share one lock.
const LOCK = Symbol.for('portfolioforge.export-lock');
const lock = ((globalThis as Record<symbol, { running: boolean } | undefined>)[LOCK] ??= { running: false });

/** The saved site's config: an export always uses what "Save to site" wrote, never what the request says. */
export async function savedConfig(): Promise<{ config: PortfolioConfig } | { error: string }> {
  let raw: unknown;
  try {
    raw = JSON.parse(await readText(configFile()));
  } catch {
    return { error: 'The saved site could not be read. Press Save to site, then export again.' };
  }
  const { config, issues } = check(raw);
  if (config) return { config };
  const first = issues[0];
  return {
    error: `The saved site has a problem${first ? ` at ${first.path}: ${first.message}` : ''}. Fix it and save again.`
  };
}

/** The largest zip, in bytes: it is made in memory, next to the files it holds. */
export const ZIP_MAX = 500_000_000;

/** The site export's files: the build, then DEPLOY.md and the rest. */
async function siteFiles(config: PortfolioConfig, build: Build, signal: AbortSignal, maxBytes?: number) {
  const built = await build(basePathOf(config), signal, maxBytes);
  if (!built.ok) return { error: built.message };
  const problem = buildProblem(built.files, config);
  if (problem) return { error: problem };
  const files: Record<string, Uint8Array | string> = { ...built.files };
  for (const extra of siteExtras(config)) files[extra.path] = extra.content;
  // Never the marker, a .git folder or the README folder; a build has none of them.
  const bad = Object.keys(files).find((name) => !safePath(name) || !owns('site', name));
  if (bad !== undefined) return { error: `The build has a file an export may not write: ${bad}.` };
  return { files };
}

/**
 * GET: the export folder and, when Export would refuse it, why. POST `{ what }`: runs that export. The
 * folder comes from the settings only (`PF_EXPORT_DIR` wins), never from the request.
 */
export async function handleExport(
  req: Request,
  build: Build = realBuild,
  places?: Places,
  zipMax = ZIP_MAX
): Promise<Response> {
  let dir: string;
  try {
    dir = exportDir(await readSettings());
  } catch {
    return send({ error: 'The settings file could not be read. Fix or delete it.' }, 500);
  }
  if (req.method === 'GET') {
    const folder = await checkFolder(dir, places);
    // fromEnv: PF_EXPORT_DIR chose the folder, so the dialog does not offer to save one.
    return send({ dir, fromEnv: !!process.env.PF_EXPORT_DIR, ...(!folder.ok && { problem: folder.message }) });
  }
  const body = await readJson(req, MAX_BYTES);
  if ('refused' in body) return body.refused;
  const what = (body.value as { what?: unknown } | null)?.what;
  if (!WHATS.includes(what as What)) return send({ error: 'Say what to export: site, zip or readme.' }, 400);
  return locked(() => run(what as What, dir, build, req.signal, places, zipMax));
}

/** One export or publish at a time: two at once would race on the same folder and the same build folder. */
export async function locked(job: () => Promise<Response>): Promise<Response> {
  if (lock.running) return send({ error: 'An export is already running.' }, 409);
  lock.running = true;
  try {
    return await job();
  } finally {
    lock.running = false;
  }
}

/** The site export into the folder from the settings, for Publish (which holds the lock). Its answer as Export's. */
export async function exportSite(signal: AbortSignal, build: Build = realBuild, places?: Places): Promise<Response> {
  let dir: string;
  try {
    dir = exportDir(await readSettings());
  } catch {
    return send({ error: 'The settings file could not be read. Fix or delete it.' }, 500);
  }
  return run('site', dir, build, signal, places, ZIP_MAX);
}

/** The GitHub README export into `github-profile/` of the export folder, for Publish (which holds the lock). */
export async function exportReadme(signal: AbortSignal, places?: Places): Promise<Response> {
  let dir: string;
  try {
    dir = exportDir(await readSettings());
  } catch {
    return send({ error: 'The settings file could not be read. Fix or delete it.' }, 500);
  }
  return run('readme', dir, realBuild, signal, places, ZIP_MAX);
}

async function run(
  what: What,
  dir: string,
  build: Build,
  signal: AbortSignal,
  places: Places | undefined,
  zipMax: number
) {
  const saved = await savedConfig();
  if ('error' in saved) return send({ error: saved.error }, 422);
  const { config } = saved;
  // A zip needs no folder. The other two check it before the build, and writeExport checks it again (the same
  // real folder) right before it writes.
  const folder = what === 'zip' ? null : await checkFolder(dir, places);
  if (folder && !folder.ok) return send({ error: folder.message }, 409);
  const target = folder?.ok ? folder.dir : '';
  const stopped = () => send({ error: 'The export was stopped.' }, 499);
  try {
    if (what === 'readme') {
      const files = Object.fromEntries(profileReadme(config).map((f) => [`${README_DIR}/${f.path}`, f.content]));
      if (signal.aborted) return stopped();
      const done = await writeExport(dir, files, 'readme', places, target);
      return send({ dir: path.join(done.dir, README_DIR), files: Object.keys(files).length, kept: done.kept });
    }
    const made = await siteFiles(config, build, signal, what === 'zip' ? zipMax : undefined);
    if ('error' in made) return send({ error: made.error }, made.error === tooBig(zipMax) ? 413 : 500);
    if (what === 'zip') {
      const size = Object.values(made.files).reduce((n, f) => n + (typeof f === 'string' ? f.length : f.byteLength), 0);
      if (size > zipMax) return send({ error: tooBig(zipMax) }, 413);
      const zip = zipFiles({ ...made.files, [MARKER]: markerText(made.files) });
      return new Response(zip as Uint8Array<ArrayBuffer>, {
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': 'attachment; filename="portfolio-site.zip"',
          'Cache-Control': 'no-store'
        }
      });
    }
    // A Cancel that came as the build ended: nothing is written.
    if (signal.aborted) return stopped();
    const done = await writeExport(dir, made.files, 'site', places, target);
    return send({ dir: done.dir, files: Object.keys(made.files).length, kept: done.kept });
  } catch (error) {
    const message = error instanceof Error && error.message.startsWith('The export folder') ? error.message : '';
    const code = (error as NodeJS.ErrnoException | null)?.code;
    return send(
      { error: message || `The export folder ${target} could not be written${code ? ` (${code})` : ''}.` },
      500
    );
  }
}
