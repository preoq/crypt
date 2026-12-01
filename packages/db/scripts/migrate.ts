import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadMigratorDbUrl } from '@crypt/config/env';
import pg from 'pg';

const dir = fileURLToPath(new URL('../../../db/migrations/', import.meta.url));
const files = readdirSync(dir).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();

const client = new pg.Client({ connectionString: loadMigratorDbUrl() });
await client.connect();
try {
  await client.query('select pg_advisory_lock(727274)');
  await client.query(
    'create table if not exists public.crypt_migrations (name text primary key, applied_at timestamptz not null default now())',
  );
  const done = new Set(
    (await client.query<{ name: string }>('select name from public.crypt_migrations')).rows.map(
      (r) => r.name,
    ),
  );
  let applied = 0;
  for (const file of files) {
    if (done.has(file)) continue;
    await client.query('begin');
    try {
      await client.query(readFileSync(dir + file, 'utf8'));
      await client.query('insert into public.crypt_migrations (name) values ($1)', [file]);
      await client.query('commit');
      applied += 1;
      console.log(`applied ${file}`);
    } catch (err) {
      await client.query('rollback');
      throw err;
    }
  }
  console.log(applied === 0 ? 'database is up to date' : `applied ${applied} migration(s)`);
} finally {
  await client.end();
}
