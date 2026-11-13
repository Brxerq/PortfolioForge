import { handleAi } from '../../../lib/ai/server';
import { refuse } from '../../../lib/guard';

export const dynamic = 'force-dynamic';

/**
 * The AI helper. Sends one request to the provider the person chose, with the key from the local settings
 * file, and returns the provider's JSON reply. Only the builder's own page on this computer may call it.
 */
export async function POST(req: Request) {
  return refuse(req) ?? handleAi(req);
}
