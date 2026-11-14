import { readJson } from '../../../lib/body';
import { refuse } from '../../../lib/guard';
import { findLogo } from '../../../lib/logo';

export const dynamic = 'force-dynamic';

const send = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const TYPES = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' } as const;

/**
 * Takes `{ domain }` and looks for that site's own icon (see `lib/logo.ts` for the network rules).
 * Replies with the picture for a preview and saves nothing: the builder uploads it after the person accepts it.
 */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const body = await readJson(req, 1000);
  if ('refused' in body) return body.refused;
  const domain = (body.value as { domain?: unknown } | null)?.domain;
  if (typeof domain !== 'string') return send({ error: 'Type a domain, like example.com' }, 400);
  const found = await findLogo(domain, undefined, req.signal);
  if (!found.ok) return send({ error: found.message }, found.status);
  return send({
    type: TYPES[found.info.ext],
    data: Buffer.from(found.bytes).toString('base64'),
    width: found.info.width,
    height: found.info.height
  });
}
