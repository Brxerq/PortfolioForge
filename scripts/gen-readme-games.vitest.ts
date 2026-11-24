import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { expect, it } from 'vitest';

/*
 * Writes packages/export/src/readme/games-data.ts: a short recording of each hero game for the GitHub README's
 * header card. A browser runs the game's own rules with its own demo player and draws with its own art
 * (scripts/readme-games/), so the card shows the real game. Run `pnpm gen:readme-games` after changing a game's
 * rules or art.
 */
const FPS = 30;
/** The games with a recorder in scripts/readme-games/record.ts. */
const GAMES = ['football', 'volleyball', 'cricket', 'snake', 'runner', 'fold', 'anvil', 'pairs', 'blocks'];

it('writes the README game recordings', async () => {
  // Vite comes with Vitest; it bundles the recorders and the game code they import for the browser.
  const require = createRequire(require_resolve('vitest'));
  type Build = (o: object) => Promise<{ output: { code: string }[] } | { output: { code: string }[] }[]>;
  const { build } = (await import(pathToFileURL(require.resolve('vite')).href)) as { build: Build };
  const out = await build({
    logLevel: 'silent',
    configFile: false,
    // The poster's art is JSX: the production runtime, as the site uses.
    esbuild: { jsx: 'automatic', jsxDev: false },
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      write: false,
      minify: true,
      lib: { entry: path.join(import.meta.dirname, 'readme-games/record.ts'), formats: ['iife'], name: 'record' }
    }
  });
  const code = (Array.isArray(out) ? out[0]! : out).output[0]!.code;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e));
  await page.addScriptTag({ content: code });
  type Recording = { fps?: number; track?: unknown[]; light?: { track: unknown[] } };
  const data: Record<string, Recording> = {};
  for (const id of GAMES) {
    const game = await page.evaluate(
      ([id, fps]) => (window as unknown as { record: Record<string, (fps: number) => Recording> }).record[id]!(fps),
      [id, FPS] as const
    );
    const own = (data[id] = { fps: FPS, ...game });
    // At least three seconds of play, at the game's own rate.
    expect((own.track ?? own.light?.track ?? []).length / own.fps, id).toBeGreaterThan(3);
  }
  await browser.close();
  const file = path.join(import.meta.dirname, '../packages/export/src/readme/games-data.ts');
  const json = JSON.stringify(data, (_, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v));
  // One string, parsed when loaded: megabytes of number lists as code are slow to compile and to type.
  writeFileSync(
    file,
    `// Written by \`pnpm gen:readme-games\` from the hero games (packages/sections/src/hero/games): do not edit.\n` +
      `// Each game's own art as data URLs and a recording of its demo, for the GitHub README's header card.\n` +
      `export type ReadmeGames = ${typeOf(JSON.parse(json))};\n` +
      `export const README_GAMES: ReadmeGames = JSON.parse(${JSON.stringify(json)});\n`
  );
  for (const id of GAMES) console.log(id, Math.round(JSON.stringify(data[id]).length / 1024), 'KB');
}, 300_000);

/** The type of a value made from JSON: a list is typed by all its items. */
function typeOf(v: unknown): string {
  if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') return typeof v;
  if (v === null) return 'null';
  if (Array.isArray(v)) {
    const items = [...new Set(v.map(typeOf))];
    return items.length ? `readonly (${items.join(' | ')})[]` : 'readonly never[]';
  }
  return `{ ${Object.entries(v as object)
    .map(([k, x]) => `readonly ${JSON.stringify(k)}: ${typeOf(x)}`)
    .join('; ')} }`;
}

function require_resolve(name: string) {
  return createRequire(import.meta.url).resolve(name);
}
