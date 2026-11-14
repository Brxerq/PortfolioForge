import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// No tracked file may hold the settings file or an API key: git keeps it for good once pushed.
const root = resolve(import.meta.dirname, '../..');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const SETTINGS = '.portfolioforge.local.json';
// Not inside a word, so a class name such as `task-...` is not a key.
const KEY = /(?<![A-Za-z0-9])(?:sk-ant-[A-Za-z0-9_-]{20,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35})/g;
// Test fixtures with an obviously fake key (`sk-test-` and counting digits). Only these keys, in these files.
// Built from parts, so this file holds no match itself.
const fake = (rest: string) => ['sk', 'test', rest].join('-');
const FAKE: Record<string, string[]> = {
  'apps/builder/lib/ai/client.test.ts': [fake('0123456789abcdWXYZ')],
  'apps/builder/lib/ai/providers/api-providers.test.ts': [fake('0123456789abcdWXYZ')],
  'apps/builder/lib/ai/server.test.ts': [fake('0123456789abcdWXYZ')],
  'apps/builder/lib/export/export.test.ts': [fake('export-0123456789WXYZ')],
  'apps/builder/lib/settings.test.ts': [fake('0123456789abcdWXYZ')],
  'tests/e2e/builder.spec.ts': [fake('0123456789abcdWXYZ')],
  'tests/e2e/connect.spec.ts': [fake('0123456789abcdWXYZ')]
};
const isSettings = (p: string) => p.split('/').pop() === SETTINGS;

describe('tracked files', () => {
  it('do not include the settings file', () => {
    expect(tracked.filter(isSettings)).toEqual([]);
  });

  it('hold no API key, except the named fake ones in tests', () => {
    const found: string[] = [];
    for (const p of tracked) {
      const file = resolve(root, p);
      // Never opened, even when tracked: the test above fails for it. A file deleted in the working tree has
      // nothing to read.
      if (isSettings(p) || !existsSync(file)) continue;
      for (const [key] of readFileSync(file, 'latin1').matchAll(KEY))
        if (!FAKE[p]?.includes(key)) found.push(`${p}: ${key.slice(0, 10)}...`);
    }
    expect(found).toEqual([]);
  });
});
