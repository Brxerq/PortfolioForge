import { refuse } from '../../../lib/guard';
import { handleVercel } from '../../../lib/export/vercel';

export const dynamic = 'force-dynamic';

/**
 * Publish to Vercel (lib/export/vercel.ts). GET: whether a Vercel key is saved, and its user name. PUT
 * `{ key }` or `{ disconnect: true }`: saves or removes the key. POST `{ step, project }`: makes the project,
 * then exports the saved site and puts it online there. Only the builder's own page may call it.
 */
export async function GET(req: Request) {
  return refuse(req) ?? handleVercel(req);
}

export async function PUT(req: Request) {
  return refuse(req) ?? handleVercel(req);
}

export async function POST(req: Request) {
  return refuse(req) ?? handleVercel(req);
}
