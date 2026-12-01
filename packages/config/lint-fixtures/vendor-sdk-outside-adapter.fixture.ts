// lints-as: apps/api/src/routes/health.ts
// expect: no-restricted-imports
import PgBoss from 'pg-boss';

export const leak = PgBoss;
