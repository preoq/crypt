import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'apps/*/src/**/*.test.{ts,tsx}',
      'packages/*/**/*.test.{ts,tsx}',
      'evals/**/*.test.ts',
    ],
    exclude: ['**/node_modules/**', '**/*.privacy.test.ts', 'e2e/**', '**/.next/**'],
  },
});
