import { refuse } from '../../../lib/guard';
import { handleExport } from '../../../lib/export/handler';

export const dynamic = 'force-dynamic';

/**
 * Export (lib/export/handler.ts). GET: the export folder from the settings, and why Export would refuse it.
 * POST `{ what: 'site' | 'zip' | 'readme' }`: builds and writes the folder, returns the same files as a zip,
 * or writes the GitHub profile README into `github-profile/`. Only the builder's own page may call it.
 */
export async function GET(req: Request) {
  return refuse(req) ?? handleExport(req);
}

export async function POST(req: Request) {
  return refuse(req) ?? handleExport(req);
}
