import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['scripts/format-config.vitest.ts'] } });
