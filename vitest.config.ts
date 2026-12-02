import { defineConfig } from 'vitest/config';

export default defineConfig({
  // apps/web's tsconfig keeps JSX for Next ("preserve"); component tests need it compiled.
  oxc: { jsx: { runtime: 'automatic' } },
  test: { include: ['apps/*/src/**/*.test.{ts,tsx}', 'packages/*/src/**/*.test.ts'] },
});
