import { refuse } from '../../../lib/guard';
import { handleSettings } from '../../../lib/settings';

export const dynamic = 'force-dynamic';

/**
 * The builder's local settings (`.portfolioforge.local.json`). GET returns them without the keys: the
 * provider in use, its model and base URL, the last 4 characters of its key, the export folder, and the
 * providers on offer. PUT (or POST) saves a change and returns the same. A key is accepted here once and
 * never sent back. Only the builder's own page on this computer may call it.
 */
export async function GET(req: Request) {
  return refuse(req) ?? handleSettings(req);
}

export async function PUT(req: Request) {
  return refuse(req) ?? handleSettings(req);
}

export const POST = PUT;
