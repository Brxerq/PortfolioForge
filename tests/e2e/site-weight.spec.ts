import { readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';

// The weight of the built demo site (apps/site/out, from `pnpm build:site`), read from disk: no page is opened.
// Sizes are gzip level 9 bytes. First-load JS is every <script src> in index.html but the noModule polyfill.
// The budgets sit about 10% above the sizes when they were set (JS 220 KB, CSS 21 KB, index.html 66 KB): raise one
// only for a change that needs the weight, and say why. CSS 24 -> 25 KB: Japanese and Korean fonts and script rules.
// CSS 25 -> 27 KB: the games' round touch buttons, full screen and the touch button settings (26 KB when set).
const BUDGET_KB = { js: 242, css: 27, html: 73 };

const OUT = path.resolve('apps', 'site', 'out');
test.skip(({ isMobile }) => isMobile, 'Files on disk: once is enough');

const gz = (file: string) => gzipSync(readFileSync(path.join(OUT, file)), { level: 9 }).length;
const kb = (bytes: number) => Math.round(bytes / 1024);

test('the built page stays within its weight budget, and no game art loads before Play', () => {
  const html = readFileSync(path.join(OUT, 'index.html'), 'utf8');
  // Under a base path the files are named from it: strip it to find them in out/.
  const local = (src: string) => src.replace(/^https?:\/\/[^/]+/, '').replace(/^.*?\/_next\//, '_next/');
  const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"[^>]*>/g)]
    .filter((m) => !/nomodule/i.test(m[0]))
    .map((m) => local(m[1]!));
  const styles = [
    ...new Set([...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => local(m[1]!)))
  ];
  expect(scripts.length).toBeGreaterThan(0);
  expect(styles.length).toBeGreaterThan(0);
  const sizes = {
    js: kb(scripts.reduce((sum, f) => sum + gz(f), 0)),
    css: kb(styles.reduce((sum, f) => sum + gz(f), 0)),
    html: kb(gzipSync(html, { level: 9 }).length)
  };
  console.log(`site weight, KB gzip: ${JSON.stringify(sizes)}`);
  for (const key of ['js', 'css', 'html'] as const) expect(sizes[key], key).toBeLessThanOrEqual(BUDGET_KB[key]);
  // The game art (WebP sprites) is in the lazy chunks only, loaded on Play (games/loaders.ts).
  for (const f of scripts) expect(readFileSync(path.join(OUT, f), 'utf8'), f).not.toContain('data:image/webp;base64');
});
