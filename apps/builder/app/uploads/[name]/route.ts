import { createReadStream } from 'node:fs';
import { open, stat } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { refuse } from '../../../lib/guard';
import { NAME, readBytes, uploadsDir } from '../../../lib/site-files';
import { inspectImage } from '../../../lib/image-bytes';
import { isPdf } from '../../../lib/pdf-bytes';
import { isMp4 } from '../../../lib/video-file';

export const dynamic = 'force-dynamic';
const TYPE = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' } as const;

/** Shows an uploaded picture in the builder preview. Only names the upload route made are served. */
export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const no = refuse(req);
  if (no) return no;
  const { name } = await params;
  if (!NAME.test(name)) return new Response('Not found', { status: 404 });
  try {
    // A video can be large: it is checked by its first bytes and sent as it is read, never all in memory.
    if (name.endsWith('.mp4')) {
      const file = path.join(uploadsDir(), name);
      const head = new Uint8Array(12);
      const handle = await open(file);
      await handle.read(head, 0, 12, 0).finally(() => handle.close());
      if (!isMp4(head)) return new Response('Not found', { status: 404 });
      const { size } = await stat(file);
      const headers = {
        'Content-Type': 'video/mp4',
        'Accept-Ranges': 'bytes',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-cache'
      };
      // Safari plays a video only when it can ask for a slice. One range: `a-b`, `a-` (to the end), `-n` (the last
      // n bytes). Anything else, or `a-b` with a after b, is not a valid range and gets the whole file.
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
      const [, a = '', b = ''] = range ?? [];
      if ((a || b) && !(a && b && Number(a) > Number(b))) {
        const start = a ? Number(a) : Math.max(0, size - Number(b));
        const end = a && b ? Math.min(Number(b), size - 1) : size - 1;
        if (start > end)
          return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } });
        return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, {
          status: 206,
          headers: {
            ...headers,
            'Content-Range': `bytes ${start}-${end}/${size}`,
            'Content-Length': String(end - start + 1)
          }
        });
      }
      return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {
        headers: { ...headers, 'Content-Length': String(size) }
      });
    }
    const bytes = await readBytes(path.join(uploadsDir(), name));
    // The CV: served only when the bytes really are a PDF.
    if (name.endsWith('.pdf'))
      return isPdf(bytes)
        ? new Response(new Uint8Array(bytes), {
            headers: {
              'Content-Type': 'application/pdf',
              'X-Content-Type-Options': 'nosniff',
              'Cache-Control': 'no-cache'
            }
          })
        : new Response('Not found', { status: 404 });
    const info = inspectImage(bytes);
    if (!info) return new Response('Not found', { status: 404 });
    return new Response(new Uint8Array(bytes), {
      headers: { 'Content-Type': TYPE[info.ext], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' }
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
