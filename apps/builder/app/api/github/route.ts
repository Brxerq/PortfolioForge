import { readJson, send } from '../../../lib/body';
import { getContributions } from '../../../lib/github';
import { refuse } from '../../../lib/guard';

export const dynamic = 'force-dynamic';

/**
 * Takes `{ user }` and replies with that GitHub user's public contribution year (see `lib/github.ts`).
 * Saves nothing: the builder puts it in the draft.
 */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const body = await readJson(req, 200);
  if ('refused' in body) return body.refused;
  const user = (body.value as { user?: unknown } | null)?.user;
  if (typeof user !== 'string') return send({ error: 'Type a GitHub user name, like example' }, 400);
  const got = await getContributions(user, undefined, req.signal);
  if (!got.ok) return send({ error: got.message }, got.status);
  return send(got.data);
}
