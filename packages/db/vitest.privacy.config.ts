import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['**/*.privacy.test.ts'], exclude: ['**/node_modules/**'], testTimeout: 15000 },
});
