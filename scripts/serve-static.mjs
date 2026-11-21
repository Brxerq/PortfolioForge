// Serves a static export folder for tests: node scripts/serve-static.mjs <dir> <port>
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'apps/site/out');
const port = Number(process.argv[3] ?? 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.ico': 'image/x-icon'
};

/** @param {string} urlPath */
function find(urlPath) {
  let name;
  try {
    name = decodeURIComponent(urlPath.split('?')[0] ?? '/');
  } catch {
    return null; // A bad escape such as `/%` is a missing page, not a crash.
  }
  const path = resolve(root, '.' + name);
  if (path !== root && !path.startsWith(root + sep)) return null;
  for (const p of [path, path + '.html', join(path, 'index.html')]) if (existsSync(p) && statSync(p).isFile()) return p;
  return null;
}

createServer((req, res) => {
  const file = find(req.url ?? '/');
  const target = file ?? join(root, '404.html');
  res.writeHead(file ? 200 : 404, {
    'content-type': /** @type {Record<string, string>} */ (TYPES)[extname(target)] ?? 'application/octet-stream'
  });
  if (existsSync(target)) createReadStream(target).pipe(res);
  else res.end('Not found');
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`));
