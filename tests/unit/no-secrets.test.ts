import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// No tracked file may hold the settings file or an API key: git keeps it for good once pushed.
const root = resolve(import.meta.dirname, '../..');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const KEY = /sk-ant-[A-Za-z0-9_-]{20,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}/g;
// Test fixtures with an obviously fake key (`sk-test-` and counting digits). Only these keys, in these files.
const FAKE: Record<string, string[]> = {
  'apps/builder/lib/ai/client.test.ts': ['sk-test-0123456789abcdWXYZ'],
  'apps/builder/lib/ai/providers/api-providers.test.ts': ['sk-test-0123456789abcdWXYZ'],
  'apps/builder/lib/ai/server.test.ts': ['sk-test-0123456789abcdWXYZ'],
  'apps/builder/lib/export/export.test.ts': ['sk-test-export-0123456789WXYZ'],
  'apps/builder/lib/settings.test.ts': ['sk-test-0123456789abcdWXYZ'],
  'tests/e2e/builder.spec.ts': ['sk-test-0123456789abcdWXYZ'],
  'tests/e2e/connect.spec.ts': ['sk-test-0123456789abcdWXYZ']
};

describe('tracked files', () => {
  it('do not include the settings file', () => {
    expect(tracked.filter((p) => p.split('/').pop() === '.portfolioforge.local.json')).toEqual([]);
  });

  it('hold no API key, except the named fake ones in tests', () => {
    const found: string[] = [];
    for (const p of tracked) {
      const file = resolve(root, p);
      // A tracked file deleted in the working tree has nothing to read.
      if (!existsSync(file)) continue;
      for (const [key] of readFileSync(file, 'latin1').matchAll(KEY))
        if (!FAKE[p]?.includes(key)) found.push(`${p}: ${key.slice(0, 10)}...`);
    }
    expect(found).toEqual([]);
  });
});
