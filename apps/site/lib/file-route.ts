import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from './config';
import { faviconFile, faviconIco, files, manifest, sitemap } from './site-files';

// Files written beside index.html at build time (see `files`). Next's own manifest.ts and sitemap.ts are not
// used: one names the file manifest.webmanifest, the other always writes a sitemap, even with no site address.
// Each file has its own static route folder (app/<file>/route.ts): `[[...lang]]` must be the only dynamic segment
// at the root. A file this config does not need answers 410, and Next's static export then writes no file.
export async function fileResponse(file: string) {
  if (!files(config).includes(file)) return new Response(null, { status: 410 });
  if (file === 'sitemap.xml') return new Response(sitemap(config), { headers: { 'Content-Type': 'application/xml' } });
  if (file === 'favicon.ico')
    return new Response(
      new Uint8Array(faviconIco(config, (f) => readFileSync(path.join(process.cwd(), 'public', f)))),
      {
        headers: { 'Content-Type': 'image/x-icon' }
      }
    );
  if (file === 'apple-touch-icon.png')
    // shortcut: the favicon PNG as it is (up to 256 px), not resized to 180 px: that needs an image library.
    return new Response(await readFile(path.join(process.cwd(), 'public', faviconFile(config)!.path)), {
      headers: { 'Content-Type': 'image/png' }
    });
  return Response.json(manifest(config), { headers: { 'Content-Type': 'application/manifest+json' } });
}
