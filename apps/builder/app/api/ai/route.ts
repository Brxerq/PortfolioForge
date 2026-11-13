import { handleAi } from '../../../lib/ai-provider';
import { refuse } from '../../../lib/guard';

export const dynamic = 'force-dynamic';

/**
 * The AI helper. Sends one task to the provider the person chose, with their own key, and returns a reply
 * that passed the config's schemas. Only the builder's own page on this computer may call it.
 */
export async function POST(req: Request) {
  return refuse(req) ?? handleAi(req);
}
