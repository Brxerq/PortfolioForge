import path from 'node:path';
import { inspectImage } from '../../../lib/image-bytes';
import { refuse } from '../../../lib/guard';
import { hashName, uploadsDir, writeAtomic } from '../../../lib/site-files';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 5_000_000;

const send = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Takes the bytes of one image. The type comes from the bytes, the name from their hash,
 * and the client never picks a path. The same picture twice makes one file.
 */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length > MAX_BYTES) return send({ error: 'Use a picture under 5 MB' }, 413);
  const info = inspectImage(bytes);
  if (!info) return send({ error: 'Use a PNG, JPG, WebP or GIF without camera data' }, 415);
  const name = hashName(bytes, info.ext);
  await writeAtomic(path.join(uploadsDir(), name), bytes);
  return send({ path: `uploads/${name}`, width: info.width, height: info.height, bytes: bytes.length });
}
