import { defineConfig } from 'drizzle-kit';

// `pnpm db:generate` writes a DRAFT into db/migrations/drafts/. Copy the SQL into the next
// numbered migration and add grants, RLS policies and extensions by hand.
export default defineConfig({
  dialect: 'postgresql',
  schema: ['./app/src/schema/*.ts', './private/src/schema.ts'],
  out: '../../db/migrations/drafts',
  schemaFilter: ['auth', 'app', 'agent', 'private', 'dict'],
});
