import { createHash, randomBytes } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, open, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { uploadsDir } from './site-files';

/** The MP4 brands (bytes 8 to 12). AVIF, HEIC, M4A and MOV start with `ftyp` too, under brands of their own. */
const MP4_BRANDS = /^(isom|iso[2-9]|mp41|mp42|avc1|M4V |mmp4|dash|MSNV|f4v )$/;

/** An MP4 file starts with an `ftyp` box: its type sits at bytes 4 to 8, its brand at 8 to 12. */
export const isMp4 = (head: Uint8Array) =>
  head.length >= 12 &&
  String.fromCharCode(...head.subarray(4, 8)) === 'ftyp' &&
  MP4_BRANDS.test(String.fromCharCode(...head.subarray(8, 12)));

/** Boxes that hold where, when and on what a video was made (`udta` with GPS in `©xyz`, the QuickTime `meta` keys). */
const PRIVATE_BOXES = new Set(['udta', 'meta']);
/** A `uuid` box with this id is XMP, which may hold the place (GPS) and the camera. Other `uuid` boxes stay. */
const XMP_UUID = Buffer.from('be7acfcb97a942e89c71999491e3afac', 'hex');
/** Boxes walked into: the file itself, the movie and each track. */
const PARENT_BOXES = new Set(['moov', 'trak']);

/**
 * Blanks the metadata boxes of an MP4 in place: each becomes a `free` box of the same size, its bytes zeroed. No
 * byte moves, so the chunk offsets stay right and the video still plays. Reads and writes in small parts.
 * A GPS track inside the media data (as some action cameras write) is not removed.
 */
export async function blankMetadata(file: string): Promise<void> {
  const fh = await open(file, 'r+');
  try {
    const head = Buffer.alloc(32);
    const zeros = Buffer.alloc(64 * 1024);
    const walk = async (start: number, end: number): Promise<void> => {
      for (let at = start; at + 8 <= end;) {
        const { bytesRead } = await fh.read(head, 0, 32, at);
        let size = head.readUInt32BE(0);
        let header = 8;
        if (size === 1) {
          if (bytesRead < 16) return;
          size = Number(head.readBigUInt64BE(8));
          header = 16;
        } else if (size === 0) size = end - at; // the box runs to the end of its parent
        // A broken size: stop here rather than guess.
        if (size < header || at + size > end) return;
        const type = head.toString('latin1', 4, 8);
        const xmp = type === 'uuid' && bytesRead >= header + 16 && head.subarray(header, header + 16).equals(XMP_UUID);
        if (PRIVATE_BOXES.has(type) || xmp) {
          await fh.write(Buffer.from('free', 'latin1'), 0, 4, at + 4);
          for (let p = at + header; p < at + size; p += zeros.length)
            await fh.write(zeros, 0, Math.min(zeros.length, at + size - p), p);
        } else if (PARENT_BOXES.has(type)) await walk(at + header, at + size);
        at += size;
      }
    };
    await walk(0, (await fh.stat()).size);
  } finally {
    await fh.close();
  }
}

/**
 * Writes a video body to apps/site/public/uploads as it arrives, never all of it in memory, and names it by the
 * hash of its bytes like a picture, then blanks its metadata (`blankMetadata`). No size limit: the person decides.
 * Null when the bytes are not an MP4.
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
    await blankMetadata(tmp);
    // Named by the bytes as sent, so the same video twice still makes one file.
    const name = `${hash.digest('hex').slice(0, 16)}.mp4`;
    const file = path.join(dir, name);
    if (await stat(file).catch(() => null)) await rm(tmp, { force: true });
    else await rename(tmp, file);
    return { path: `uploads/${name}`, bytes: size };
  } catch (error) {
    out.destroy();
    await rm(tmp, { force: true });
    throw error;
  }
}
