import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../../lib/config';
import { faviconFile, files, manifest, sitemap } from '../../lib/site-files';

// Files written beside index.html at build time (see `files`). Next's own manifest.ts and sitemap.ts are not
// used: one names the file manifest.webmanifest, the other always writes a sitemap, even with no site address.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => files(config).map((file) => ({ file }));

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === 'sitemap.xml') return new Response(sitemap(config), { headers: { 'Content-Type': 'application/xml' } });
  if (file === 'apple-touch-icon.png')
    // shortcut: the favicon PNG as it is (up to 256 px), not resized to 180 px: that needs an image library.
    return new Response(await readFile(path.join(process.cwd(), 'public', faviconFile(config)!.path)), {
      headers: { 'Content-Type': 'image/png' }
    });
  return Response.json(manifest(config), { headers: { 'Content-Type': 'application/manifest+json' } });
}
