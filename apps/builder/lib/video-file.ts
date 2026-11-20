import { createHash, randomBytes } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { uploadsDir } from './site-files';

/** An MP4 file starts with an `ftyp` box: its type sits at bytes 4 to 8. */
export const isMp4 = (head: Uint8Array) =>
  head.length >= 12 && String.fromCharCode(head[4]!, head[5]!, head[6]!, head[7]!) === 'ftyp';

/**
 * Writes a video body to apps/site/public/uploads as it arrives, never all of it in memory, and names it by the
 * hash of its bytes like a picture. No size limit: the person decides. Null when the bytes are not an MP4.
 */
export async function saveVideo(body: ReadableStream<Uint8Array>): Promise<{ path: string; bytes: number } | null> {
  const dir = uploadsDir();
  await mkdir(dir, { recursive: true });
  const tmp = path.join(dir, `video-${randomBytes(4).toString('hex')}.tmp`);
  const hash = createHash('sha256');
  const out = createWriteStream(tmp);
  let size = 0;
  let head = new Uint8Array(0);
  try {
    const reader = body.getReader();
    for (let r = await reader.read(); !r.done; r = await reader.read()) {
      if (head.length < 12) head = Uint8Array.from([...head, ...r.value.subarray(0, 12 - head.length)]);
      hash.update(r.value);
      size += r.value.length;
      if (!out.write(r.value)) await new Promise<void>((go) => out.once('drain', () => go()));
    }
    await new Promise<void>((done, fail) => out.end((e?: Error | null) => (e ? fail(e) : done())));
    if (!isMp4(head)) {
      await rm(tmp, { force: true });
      return null;
    }
    const name = `${hash.digest('hex').slice(0, 16)}.mp4`;
    const file = path.join(dir, name);
    // The same video twice makes one file.
    if (await stat(file).catch(() => null)) await rm(tmp, { force: true });
    else await rename(tmp, file);
    return { path: `uploads/${name}`, bytes: size };
  } catch (error) {
    out.destroy();
    await rm(tmp, { force: true });
    throw error;
  }
}
