import { handleModels } from '../../../../lib/ai/server';
import { refuse } from '../../../../lib/guard';

export const dynamic = 'force-dynamic';

/**
 * The model ids a provider offers, from its own list (with the key from the local settings file, or from the
 * program on this computer). POST, so only the builder's own page may start it. No reply holds the key.
 */
export async function POST(req: Request) {
  return refuse(req) ?? handleModels(req);
}
