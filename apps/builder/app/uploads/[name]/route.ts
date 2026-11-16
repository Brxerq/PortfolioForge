import path from 'node:path';
import { refuse } from '../../../lib/guard';
import { NAME, readBytes, uploadsDir } from '../../../lib/site-files';
import { inspectImage } from '../../../lib/image-bytes';
import { isPdf } from '../../../lib/pdf-bytes';

export const dynamic = 'force-dynamic';
const TYPE = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' } as const;

/** Shows an uploaded picture in the builder preview. Only names the upload route made are served. */
export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const no = refuse(req);
  if (no) return no;
  const { name } = await params;
  if (!NAME.test(name)) return new Response('Not found', { status: 404 });
  try {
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
