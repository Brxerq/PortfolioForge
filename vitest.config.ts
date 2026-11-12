import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'packages/*/src/**/*.test.ts',
      'scripts/**/*.test.mjs',
      'tests/unit/**/*.test.ts',
      'apps/*/lib/**/*.test.ts'
    ]
  }
});
