import path from 'node:path';
import { profileReadme, siteExtras, zipFiles } from '@portfolioforge/export';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { readJson } from '../body';
import { check } from '../check';
import { exportDir, readSettings } from '../settings';
import { configFile, readText } from '../site-files';
import { realBuild, type Build } from './build';
import { basePathOf, buildProblem } from './check-build';
import { checkFolder, MARKER, type Places } from './folder';
import { markerText, owns, README_DIR, safePath, writeExport } from './write';

const send = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const MAX_BYTES = 1_000;

/** What a press asks for: the site into the folder, the same files as a zip, or the GitHub profile README. */
export type What = 'site' | 'zip' | 'readme';
const WHATS: What[] = ['site', 'zip', 'readme'];

// One export at a time: two at once would race on the same folder and the same build folder.
let queue: Promise<unknown> = Promise.resolve();
const oneAtATime = <T>(run: () => Promise<T>): Promise<T> => {
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
};

/** The saved site's config: an export always uses what "Save to site" wrote, never what the request says. */
async function savedConfig(): Promise<{ config: PortfolioConfig } | { error: string }> {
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

/** The site export's files: the build, then DEPLOY.md and the rest, then the marker (so a zip holds it too). */
async function siteFiles(config: PortfolioConfig, build: Build, signal: AbortSignal) {
  const built = await build(basePathOf(config), signal);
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
export async function handleExport(req: Request, build: Build = realBuild, places?: Places): Promise<Response> {
  let dir: string;
  try {
    dir = exportDir(await readSettings());
  } catch {
    return send({ error: 'The settings file could not be read. Fix or delete it.' }, 500);
  }
  if (req.method === 'GET') {
    const folder = await checkFolder(dir, places);
    return send({ dir, ...(!folder.ok && { problem: folder.message }) });
  }
  const body = await readJson(req, MAX_BYTES);
  if ('refused' in body) return body.refused;
  const what = (body.value as { what?: unknown } | null)?.what;
  if (!WHATS.includes(what as What)) return send({ error: 'Say what to export: site, zip or readme.' }, 400);

  return oneAtATime(async () => {
    const saved = await savedConfig();
    if ('error' in saved) return send({ error: saved.error }, 422);
    const { config } = saved;
    // A zip needs no folder; the other two check it before the build, and write only to its real path.
    const folder = what === 'zip' ? null : await checkFolder(dir, places);
    if (folder && !folder.ok) return send({ error: folder.message }, 409);
    const target = folder?.ok ? folder.dir : '';
    try {
      if (what === 'readme') {
        const files = Object.fromEntries(profileReadme(config).map((f) => [`${README_DIR}/${f.path}`, f.content]));
        await writeExport(target, files, 'readme');
        return send({ dir: path.join(target, README_DIR), files: Object.keys(files).length });
      }
      const made = await siteFiles(config, build, req.signal);
      if ('error' in made) return send({ error: made.error }, 500);
      if (what === 'zip') {
        const zip = zipFiles({ ...made.files, [MARKER]: markerText(Object.keys(made.files)) });
        return new Response(zip as Uint8Array<ArrayBuffer>, {
          headers: {
            'Content-Type': 'application/zip',
            'Content-Disposition': 'attachment; filename="portfolio-site.zip"',
            'Cache-Control': 'no-store'
          }
        });
      }
      // A Cancel that came as the build ended: nothing is written.
      if (req.signal.aborted) return send({ error: 'The export was stopped.' }, 499);
      await writeExport(target, made.files, 'site');
      return send({ dir: target, files: Object.keys(made.files).length });
    } catch (error) {
      const message = error instanceof Error && error.message.startsWith('The export folder') ? error.message : '';
      return send({ error: message || `The export folder ${target} could not be written.` }, 500);
    }
  });
}
