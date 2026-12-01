import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// ---------------------------------------------------------------------------
// Import boundaries. Mirrors the table in CLAUDE.md. Never disable these rules.
// ---------------------------------------------------------------------------
const g = (group, message) => ({ group, message });

const EE = g(
  ['**/ee', '**/ee/**', '@mastra/*/ee', '@mastra/*/ee/*'],
  'Only Mastra Apache-2.0 parts may be used; never import from an ee/ path.',
);
const DB_PRIVATE = g(
  ['@crypt/db/private', '@crypt/db/private/*', '**/db/private', '**/db/private/**'],
  'Private content must never reach AI paths. Only the API private-note, export and deletion routes may import db/private.',
);
const VENDOR_MESSAGE =
  'Vendor SDKs may only be imported inside an adapters/ folder. Use ModelGateway, Retriever, JobQueue, BlobStore or Tracer.';
// Bare package names use `paths` (exact match) so a local folder such as ./adapters/pg-boss is not caught.
const VENDOR_PATHS = [
  'pg-boss',
  'openai',
  'resend',
  'langfuse',
  'exa-js',
  'posthog-js',
  'posthog-node',
  'ai',
].map((name) => ({ name, message: VENDOR_MESSAGE }));
const VENDOR_SDKS = g(
  [
    '@ai-sdk/*',
    '@anthropic-ai/*',
    '@google/genai',
    '@google/generative-ai',
    '@opentelemetry/*',
    '@sentry/*',
    '@aws-sdk/*',
    '@paddle/*',
    '@tavily/*',
  ],
  VENDOR_MESSAGE,
);
const NO_DB = g(['@crypt/db', '@crypt/db/*'], 'This package must not import packages/db.');
const NO_AI = g(['@crypt/ai', '@crypt/ai/*'], 'This package must not import packages/ai.');
const NO_DICT = g(['@crypt/dictionary', '@crypt/dictionary/*'], 'apps/web must not import the dictionary package.');
const NO_SERVER_SDK = g(
  ['drizzle-orm', 'drizzle-orm/*', 'pg', 'hono', 'hono/*', '@hono/*', '@mastra/*', 'pg-boss'],
  'apps/web must not import server SDKs.',
);
// better-auth root is server code; web may use only better-auth/react (the Better Auth client).
const WEB_PATHS = [
  { name: 'better-auth', message: 'apps/web may import only better-auth/react.' },
  { name: 'better-auth/node', message: 'apps/web may import only better-auth/react.' },
];

const block = (files, patterns, paths = [], vendor = true) => ({
  files,
  rules: {
    'no-restricted-imports': ['error', { patterns, paths: vendor ? [...VENDOR_PATHS, ...paths] : paths }],
  },
});

const BASE = [EE, DB_PRIVATE, VENDOR_SDKS];
const BASE_ADAPTER = [EE, DB_PRIVATE];
const SRC = ['**/*.{ts,tsx,js,mjs,cjs}'];

// [directory, extra forbidden groups, extra forbidden paths]
const groups = [
  ['apps/web', [NO_DB, NO_AI, NO_DICT, NO_SERVER_SDK], WEB_PATHS], // may import contract, ui, graph, tokens
  ['apps/worker', []], // db/private is already in BASE
  ['packages/ai', []],
  ['packages/ui', [NO_DB, NO_AI]],
  ['packages/graph', [NO_DB, NO_AI]],
  ['packages/tokens', [NO_DB, NO_AI]],
];

const boundaryBlocks = [
  block(SRC, BASE),
  block(['**/adapters/**'], BASE_ADAPTER, [], false),
  ...groups.flatMap(([dir, extra, paths = []]) => [
    block([`${dir}/**`], [...BASE, ...extra], paths),
    block([`${dir}/**/adapters/**`], [...BASE_ADAPTER, ...extra], paths, false),
  ]),
  // The only places allowed to import db/private: the API private-note, export and deletion
  // routes, and the db package itself.
  block(
    [
      'apps/api/src/routes/private-notes.{ts,tsx}',
      'apps/api/src/routes/private-notes/**',
      'apps/api/src/routes/export.{ts,tsx}',
      'apps/api/src/routes/export/**',
      'apps/api/src/routes/deletion.{ts,tsx}',
      'apps/api/src/routes/deletion/**',
      'packages/db/**',
    ],
    [EE, VENDOR_SDKS],
  ),
];

export default [
  {
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/.open-next/**',
      '**/.turbo/**',
      '**/dist/**',
      '**/coverage/**',
      '**/generated/**',
      '**/playwright-report/**',
      '**/test-results/**',
      '**/lint-fixtures/**',
      'db/migrations/**',
      'apps/web/next-env.d.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      // Named exports only; Next pages/layouts and config files are exempted below.
      'no-restricted-exports': ['error', { restrictDefaultExports: { direct: true } }],
    },
  },
  ...boundaryBlocks,
  {
    files: [
      '**/{page,layout,loading,error,not-found,template}.tsx',
      '**/*.config.{js,mjs,cjs,ts}',
      '**/drizzle.config.ts',
    ],
    rules: { 'no-restricted-exports': 'off' },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'e2e/**', '**/*.fixture.ts'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
];
