import { SCENE_DATA } from '@portfolioforge/engine';
import { refuse } from '../../../lib/guard';

/** A built-in scene's picture for the builder preview, as the built site serves it (apps/site/app/scenes). */
export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const no = refuse(req);
  if (no) return no;
  const { file } = await params;
  const data = file.endsWith('.webp') ? SCENE_DATA[file.slice(0, -'.webp'.length)] : undefined;
  if (!data) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(Buffer.from(data.slice(data.indexOf(',') + 1), 'base64')), {
    headers: { 'Content-Type': 'image/webp', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'max-age=3600' }
  });
}
