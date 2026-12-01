import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// apps/web is a browser app: it talks to the API only through @crypt/contract, never to server code.
const WEB_FORBIDDEN = {
  patterns: ['@crypt/api', '@crypt/api/*', 'drizzle-orm', 'drizzle-orm/*', 'pg', 'hono', 'hono/*', '@hono/*'],
  paths: [{ name: 'better-auth', message: 'apps/web may import only better-auth/react.' }],
};

export default [
  {
    ignores: ['**/node_modules/**', '**/.next/**', '**/.open-next/**', '**/generated/**', 'apps/api/drizzle/**', 'apps/web/next-env.d.ts'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-restricted-exports': ['error', { restrictDefaultExports: { direct: true } }],
    },
  },
  { files: ['apps/web/**'], rules: { 'no-restricted-imports': ['error', WEB_FORBIDDEN] } },
  {
    files: ['**/{page,layout}.tsx', '**/*.config.{js,mjs,ts}'],
    rules: { 'no-restricted-exports': 'off' },
  },
  { files: ['**/*.test.{ts,tsx}'], rules: { '@typescript-eslint/no-non-null-assertion': 'off' } },
];
