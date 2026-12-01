import { sql } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';

export type Transaction<S extends Record<string, unknown>> = Parameters<
  Parameters<NodePgDatabase<S>['transaction']>[0]
>[0];

export interface ScopedDb<S extends Record<string, unknown>> {
  /** Raw drizzle handle. Use only for tables without per-user RLS (auth, shared catalogue). */
  readonly db: NodePgDatabase<S>;
  /** Runs fn in a transaction with app.user_id set for RLS. Every user-data query goes here. */
  withUser<T>(userId: string, fn: (tx: Transaction<S>) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

/**
 * Builds a database handle that connects lazily, so importing a db module never requires its
 * env var (the worker imports aiDb but must never need DATABASE_URL_APP, and vice versa).
 */
export function createScopedDb<S extends Record<string, unknown>>(
  getUrl: () => string,
  schema: S,
): ScopedDb<S> {
  let state: { pool: pg.Pool; db: NodePgDatabase<S> } | undefined;
  const get = () => {
    if (!state) {
      const pool = new pg.Pool({ connectionString: getUrl(), max: 10 });
      state = { pool, db: drizzle(pool, { schema }) };
    }
    return state;
  };
  return {
    get db() {
      return get().db;
    },
    async withUser(userId, fn) {
      if (!userId) throw new Error('withUser requires a userId');
      return get().db.transaction(async (tx) => {
        // Equivalent to SET LOCAL app.user_id, but parameterised. Scoped to this transaction.
        await tx.execute(sql`select set_config('app.user_id', ${userId}, true)`);
        return fn(tx);
      });
    },
    async close() {
      const s = state;
      state = undefined;
      await s?.pool.end();
    },
  };
}
