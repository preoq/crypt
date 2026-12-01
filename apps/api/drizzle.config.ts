import { defineConfig } from 'drizzle-kit';
import { DEV_DEFAULTS } from './src/core/env';

// Alembic-style flow: edit a *.schema.ts, `pnpm db:generate` writes SQL into drizzle/, `pnpm db:migrate` applies it.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/features/*/*.schema.ts',
  out: './drizzle',
  dbCredentials: { url: process.env.DATABASE_URL ?? DEV_DEFAULTS.DATABASE_URL },
});
