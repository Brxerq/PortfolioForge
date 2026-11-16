import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// The start files for people who do not code must match package.json.
const root = resolve(import.meta.dirname, '../..');
const read = (f: string) => readFileSync(resolve(root, f), 'utf8');
const pkg = JSON.parse(read('package.json')) as {
  packageManager: string;
  engines: { node: string };
  scripts: Record<string, string>;
};
const pnpmVersion = pkg.packageManager.replace('pnpm@', '');
const [major, minor] = pkg.engines.node.replace('>=', '').split('.');

describe.each(['start-windows.bat', 'start-mac.command', 'start-linux.sh'])('%s', (file) => {
  const text = read(file);

  it('exists and runs a real script', () => {
    expect(existsSync(resolve(root, file))).toBe(true);
    expect(pkg.scripts['dev:builder']).toBeDefined();
    expect(text).toContain('dev:builder');
  });

  it('matches the node and pnpm versions', () => {
    expect(text).toContain(`v[0]>${major}||(v[0]==${major}&&v[1]>=${minor})`);
    expect(text).toContain(`pnpm@${pnpmVersion}`);
    expect(text).toContain('nodejs.org');
  });

  it('uses the builder port', () => {
    expect(read('apps/builder/package.json')).toContain('--port 3200');
    expect(text).toContain('3200');
  });
});

it('the doc names the start files', () => {
  const doc = read('docs/start-without-coding.md');
  for (const f of ['start-windows.bat', 'start-mac.command', 'start-linux.sh']) expect(doc).toContain(f);
});
