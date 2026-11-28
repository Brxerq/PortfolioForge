import { refuse } from '../../../lib/guard';
import { handlePublish } from '../../../lib/export/publish';

export const dynamic = 'force-dynamic';

/**
 * Publish (lib/export/publish.ts). GET: whether gh and git are ready, and the GitHub user name. POST `{ repo }`:
 * exports the saved site and pushes it to that repo with GitHub Pages on. Only the builder's own page may call it.
 */
export async function GET(req: Request) {
  return refuse(req) ?? handlePublish(req);
}

export async function POST(req: Request) {
  return refuse(req) ?? handlePublish(req);
}
