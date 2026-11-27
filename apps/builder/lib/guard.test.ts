import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { refuse } from './guard';

const APP = resolve(import.meta.dirname, '../app');
const METHODS = 'GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS';

/**
 * The HTTP handlers a route file exports, each with true when its first statement is the guard:
 * `return refuse(req) ?? ...` or `const no = refuse(req); if (no) return no;`. `export const POST = PUT`
 * counts as its target. Any other way of exporting a handler counts as unguarded.
 */
function handlers(src: string): Record<string, boolean> {
  const found: Record<string, boolean> = {};
  for (const m of src.matchAll(new RegExp(`export\\s+async\\s+function\\s+(${METHODS})\\s*\\(\\s*(\\w+)`, 'g'))) {
    const [all, method = '', p = ''] = m;
    // The body starts at the first `{` after the closing `)` of the parameters (a parameter may hold braces).
    let i = m.index + all.lastIndexOf('(');
    for (let depth = 0; i < src.length; i++) {
      if (src[i] === '(') depth++;
      if (src[i] === ')' && --depth === 0) break;
    }
    // No closing `)`: not a handler this check can read, so it counts as unguarded.
    if (i >= src.length) {
      found[method] = false;
      continue;
    }
    const body = src.slice(src.indexOf('{', i) + 1).trimStart();
    const first = new RegExp(
      `^(return\\s+refuse\\(${p}\\)\\s*\\?\\?|const\\s+(\\w+)\\s*=\\s*refuse\\(${p}\\);\\s*if\\s*\\(\\2\\)\\s*return\\s+\\2;)`
    );
    found[method] = first.test(body);
  }
  for (const m of src.matchAll(new RegExp(`export\\s+const\\s+(${METHODS})\\s*=\\s*(\\w+)\\s*;`, 'g')))
    found[m[1] ?? ''] = found[m[2] ?? ''] === true;
  for (const m of src.matchAll(
    new RegExp(`export\\s+(?:const|let|var|function|async\\s+function)\\s+(${METHODS})\\b`, 'g')
  ))
    found[m[1] ?? ''] ??= false;
  if (/export\s*\{/.test(src)) found['export { ... }'] = false;
  return found;
}

const routes = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? routes(join(dir, e.name)) : /^route\.[jt]sx?$/.test(e.name) ? [join(dir, e.name)] : []
  );

describe('every builder route', () => {
  const files = routes(APP);

  it('is found', () => {
    expect(files.length).toBeGreaterThanOrEqual(12);
  });

  it.each(files.map((f) => [relative(APP, f).replaceAll('\\', '/'), f]))('%s calls the guard first', (_, file) => {
    const found = handlers(readFileSync(file, 'utf8'));
    expect(Object.keys(found).length).toBeGreaterThan(0);
    expect(Object.entries(found).filter(([, ok]) => !ok)).toEqual([]);
  });
});

describe('handlers', () => {
  it('flags a handler without the guard, or with it after other work', () => {
    expect(handlers('export async function POST(req: Request) {\n  return handle(req);\n}')).toEqual({ POST: false });
    expect(
      handlers('export async function GET(req: Request) {\n  await work();\n  return refuse(req) ?? handle(req);\n}')
    ).toEqual({ GET: false });
    expect(handlers('export const POST = async (req: Request) => handle(req);')).toEqual({ POST: false });
    expect(handlers('async function PUT(req) {}\nexport { PUT };')).toMatchObject({ 'export { ... }': false });
  });

  it('reads a signature wrapped over lines, as Prettier writes a long one', () => {
    const wrapped = (first: string) =>
      `export async function GET(\n  req: Request,\n  { params }: { params: Promise<{ f: string }> }\n) {\n  ${first}\n}`;
    expect(handlers(wrapped('return refuse(req) ?? handle(req);'))).toEqual({ GET: true });
    expect(handlers(wrapped('return handle(req);'))).toEqual({ GET: false });
  }, 2000);

  it('takes both guard patterns, a parameter with braces and an alias', () => {
    const src = `export async function GET(req: Request, { params }: { params: Promise<{ f: string }> }) {
  const no = refuse(req);
  if (no) return no;
}
export async function PUT(req: Request) {
  return refuse(req) ?? handle(req);
}
export const POST = PUT;
export const dynamic = 'force-dynamic';`;
    expect(handlers(src)).toEqual({ GET: true, PUT: true, POST: true });
  });
});

describe('refuse', () => {
  const req = (host: string, method = 'GET', origin?: string) =>
    new Request(`http://${host}/api/x`, { method, headers: { host, ...(origin ? { origin } : {}) } });

  it('refuses another host, and a write from another origin', () => {
    expect(refuse(req('evil.example.com'))?.status).toBe(403);
    expect(refuse(req('127.0.0.1:3200', 'POST', 'http://evil.example.com'))?.status).toBe(403);
    expect(refuse(req('127.0.0.1:3200', 'POST'))?.status).toBe(403);
  });

  it('lets the builder page itself through', () => {
    expect(refuse(req('127.0.0.1:3200'))).toBeNull();
    expect(refuse(req('localhost:3200', 'POST', 'http://localhost:3200'))).toBeNull();
  });
});
