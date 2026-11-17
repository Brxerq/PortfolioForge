import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { test } from '@playwright/test';
import { LANGS_BASE, LANGS_OUT } from './langs-fixture';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css'
};

/** Serves the copy for the tests of this file, as the host would, and gives its origin before the first test. */
export function serveLangs(ready: (origin: string) => void) {
  let server: Server;
  test.beforeAll(async () => {
    server = createServer((req, res) => {
      const url = decodeURIComponent((req.url ?? '/').split('?')[0]!);
      const rel = url.startsWith(`${LANGS_BASE}/`) ? url.slice(LANGS_BASE.length) : null;
      const file = rel === null ? null : path.join(LANGS_OUT, rel);
      const found = file && [file, path.join(file, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile());
      if (!found || !path.resolve(found).startsWith(LANGS_OUT)) {
        // As the host does: the one 404 file, with the 404 status.
        const missing = path.join(LANGS_OUT, '404.html');
        if (rel === null || !existsSync(missing)) return res.writeHead(404).end('Not found');
        res.writeHead(404, { 'content-type': TYPES['.html']! });
        return createReadStream(missing).pipe(res);
      }
      res.writeHead(200, { 'content-type': TYPES[path.extname(found)] ?? 'application/octet-stream' });
      createReadStream(found).pipe(res);
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    ready(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
  });
  test.afterAll(() => new Promise<void>((done) => server.close(() => done())));
}
