import path from 'node:path';
import { readBody, send } from '../../../lib/body';
import { MAX_BYTES, inspectImage, stripGifMeta } from '../../../lib/image-bytes';
import { refuse } from '../../../lib/guard';
import { isPdf } from '../../../lib/pdf-bytes';
import { hashName, uploadsDir, writeAtomic } from '../../../lib/site-files';
import { saveVideo } from '../../../lib/video-file';

export const dynamic = 'force-dynamic';

/**
 * Takes the bytes of one image. The type comes from the bytes, the name from their hash,
 * and the client never picks a path. The same picture twice makes one file.
 */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  // A video goes to disk as it arrives, with no size limit: the person decides (the builder warns over 50 MB).
  if (req.headers.get('content-type') === 'video/mp4') {
    const saved = req.body && (await saveVideo(req.body));
    return saved ? send(saved) : send({ error: 'Use an MP4 video' }, 415);
  }
  const raw = await readBody(req, MAX_BYTES);
  if (!raw) return send({ error: 'Use a picture under 5 MB' }, 413);
  // The CV: a PDF, told by its first bytes like a picture is, stored as it is under its hash name.
  if (isPdf(raw)) {
    const name = hashName(raw, 'pdf');
    await writeAtomic(path.join(uploadsDir(), name), raw);
    return send({ path: `uploads/${name}`, bytes: raw.length });
  }
  const info = inspectImage(raw);
  // A GIF is stored as it is (canvas would drop its frames), so its comment and app blocks are cut here.
  const bytes = info?.ext === 'gif' ? stripGifMeta(raw) : raw;
  if (!info || !bytes) return send({ error: 'Use a PNG, JPG, WebP or GIF without camera data' }, 415);
  const name = hashName(bytes, info.ext);
  await writeAtomic(path.join(uploadsDir(), name), bytes);
  return send({ path: `uploads/${name}`, width: info.width, height: info.height, bytes: bytes.length });
}
