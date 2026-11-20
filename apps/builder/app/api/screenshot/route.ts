import { readJson, send } from '../../../lib/body';
import { refuse } from '../../../lib/guard';
import { takeShots } from '../../../lib/screenshot';

export const dynamic = 'force-dynamic';

/**
 * Takes `{ link }` and opens it in a hidden browser on this computer (see `lib/screenshot.ts` for the rules).
 * Replies with a desktop and a phone picture for a preview and saves nothing: the builder uploads one after
 * the person accepts it.
 */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const body = await readJson(req, 3000);
  if ('refused' in body) return body.refused;
  const link = (body.value as { link?: unknown } | null)?.link;
  if (typeof link !== 'string') return send({ error: 'Type a link, like https://example.com' }, 400);
  const shots = await takeShots(link, undefined, req.signal);
  if (!shots.ok) return send({ error: shots.message }, shots.status);
  return send({ desktop: shots.desktop, phone: shots.phone });
}
