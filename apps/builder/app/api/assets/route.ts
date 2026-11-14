import path from 'node:path';
import { readBody } from '../../../lib/body';
import { MAX_BYTES, inspectImage, stripGifMeta } from '../../../lib/image-bytes';
import { refuse } from '../../../lib/guard';
import { hashName, uploadsDir, writeAtomic } from '../../../lib/site-files';

export const dynamic = 'force-dynamic';

const send = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Takes the bytes of one image. The type comes from the bytes, the name from their hash,
 * and the client never picks a path. The same picture twice makes one file.
 */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const raw = await readBody(req, MAX_BYTES);
  if (!raw) return send({ error: 'Use a picture under 5 MB' }, 413);
  const info = inspectImage(raw);
  // A GIF is stored as it is (canvas would drop its frames), so its comment and app blocks are cut here.
  const bytes = info?.ext === 'gif' ? stripGifMeta(raw) : raw;
  if (!info || !bytes) return send({ error: 'Use a PNG, JPG, WebP or GIF without camera data' }, 415);
  const name = hashName(bytes, info.ext);
  await writeAtomic(path.join(uploadsDir(), name), bytes);
  return send({ path: `uploads/${name}`, width: info.width, height: info.height, bytes: bytes.length });
}
