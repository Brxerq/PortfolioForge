import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['scripts/gen-readme-scenes.vitest.ts'] } });
