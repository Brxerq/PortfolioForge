import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Cold renders and file writes pass in about 1 s alone but go past 5 s on a busy machine.
    testTimeout: 20_000,
    setupFiles: ['tests/unit/no-network.ts'],
    include: [
      'packages/*/src/**/*.test.ts',
      'scripts/**/*.test.mjs',
      'tests/unit/**/*.test.ts',
      'apps/*/lib/**/*.test.ts'
    ]
  }
});
