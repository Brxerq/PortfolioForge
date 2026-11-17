import { SCENE_DATA, sceneFile } from '@portfolioforge/engine';
import { config } from '../../../lib/config';

export const dynamic = 'force-static';
export const dynamicParams = false;

// Only the scenes this config uses get a file. With none, one placeholder answers 410, and Next then writes no file.
const used = () => [
  ...new Set(
    [...JSON.stringify(config).matchAll(/"builtin:([a-z0-9-]+)"/g)].map((m) => m[1]!).filter((id) => SCENE_DATA[id])
  )
];

export function generateStaticParams() {
  const ids = used();
  return ids.length ? ids.map((id) => ({ file: sceneFile(id).slice('scenes/'.length) })) : [{ file: 'none.webp' }];
}

/** A scene's picture as its own file, so the page links it once instead of holding a copy for every use. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const id = file.replace(/\.webp$/, '');
  const data = used().includes(id) ? SCENE_DATA[id] : undefined;
  if (!data) return new Response(null, { status: 410 });
  return new Response(new Uint8Array(Buffer.from(data.slice(data.indexOf(',') + 1), 'base64')), {
    headers: { 'Content-Type': 'image/webp' }
  });
}
