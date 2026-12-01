import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as auth from '../features/auth/auth.schema';

/** Register every feature's *.schema.ts here. */
const schema = { ...auth };

export function createDb(connectionString: string) {
  const pool = new pg.Pool({ connectionString, max: 10 });
  return { db: drizzle(pool, { schema }), close: () => pool.end() };
}

export type Db = ReturnType<typeof createDb>['db'];
