import { loadAiDbUrl } from '@crypt/config/env';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * Connects as crypt_ai and proves the privacy boundary at the database level.
 * Needs a migrated database: docker compose up -d && pnpm db:migrate.
 */
const client = new pg.Client({ connectionString: loadAiDbUrl() });

type PgError = { code?: string; message?: string };

async function expectDenied(text: string, values: unknown[] = []) {
  await client.query('begin');
  let error: PgError | undefined;
  try {
    await client.query(text, values);
  } catch (e) {
    error = e as PgError;
  } finally {
    await client.query('rollback');
  }
  expect(error, `expected permission denied for: ${text}`).toBeDefined();
  expect(error?.code).toBe('42501'); // insufficient_privilege
  expect(error?.message).toMatch(/permission denied/);
}

const scope = (userId: string) => client.query("select set_config('app.user_id', $1, true)", [userId]);

beforeAll(async () => {
  await client.connect();
});
afterAll(async () => {
  await client.end();
});

describe('crypt_ai connection', () => {
  it('is really crypt_ai, not a superuser and not bypassing RLS', async () => {
    const { rows } = await client.query(
      'select current_user as u, r.rolsuper, r.rolbypassrls from pg_roles r where r.rolname = current_user',
    );
    expect(rows[0]).toMatchObject({ u: 'crypt_ai', rolsuper: false, rolbypassrls: false });
  });

  it('has no usage on private and no access to auth', async () => {
    const { rows } = await client.query(
      `select has_schema_privilege('crypt_ai','private','USAGE') as private_usage,
              has_schema_privilege('crypt_ai','auth','USAGE') as auth_usage,
              has_schema_privilege('crypt_ai','app','USAGE') as app_usage`,
    );
    expect(rows[0]).toEqual({ private_usage: false, auth_usage: false, app_usage: true });
  });

  it('holds no privilege on any table in private or auth (covers future tables)', async () => {
    const { rows } = await client.query(
      `select n.nspname, c.relname
         from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname in ('private','auth') and c.relkind in ('r','p','v','m')
          and (has_table_privilege('crypt_ai', c.oid, 'SELECT')
            or has_table_privilege('crypt_ai', c.oid, 'INSERT')
            or has_table_privilege('crypt_ai', c.oid, 'UPDATE')
            or has_table_privilege('crypt_ai', c.oid, 'DELETE'))`,
    );
    expect(rows).toEqual([]);
  });
});

describe('private.private_notes', () => {
  it('denies SELECT', () => expectDenied('select * from private.private_notes'));
  it('denies INSERT', () =>
    expectDenied(
      "insert into private.private_notes (user_id, crypt_id, body) values ('u', gen_random_uuid(), 'x')",
    ));
  it('denies UPDATE', () => expectDenied("update private.private_notes set body = 'x'"));
  it('denies DELETE', () => expectDenied('delete from private.private_notes'));
  it('denies reading auth.user', () => expectDenied('select * from auth."user"'));
});

describe('app.crypts', () => {
  it('can be read', async () => {
    const { rows } = await client.query('select count(*)::int as n from app.crypts');
    expect(typeof rows[0]?.n).toBe('number');
  });

  it("RLS hides another user's crypt and shows nothing when unscoped", async () => {
    await client.query('begin');
    try {
      const work = await client.query<{ id: string }>(
        "insert into app.works (title, author) values ('Privacy test', 'Nobody') returning id",
      );
      const workId = work.rows[0]?.id;
      await scope('user-a');
      await client.query('insert into app.crypts (user_id, work_id) values ($1, $2)', ['user-a', workId]);
      await scope('user-b');
      await client.query('insert into app.crypts (user_id, work_id) values ($1, $2)', ['user-b', workId]);

      await scope('user-a');
      const asA = await client.query<{ user_id: string }>('select user_id from app.crypts');
      expect(asA.rows.map((r) => r.user_id)).toEqual(['user-a']);

      await scope('user-b');
      const asB = await client.query<{ user_id: string }>('select user_id from app.crypts');
      expect(asB.rows.map((r) => r.user_id)).toEqual(['user-b']);

      await scope('');
      const unscoped = await client.query('select 1 from app.crypts');
      expect(unscoped.rowCount).toBe(0);

      // WITH CHECK: cannot write a row for someone else.
      await scope('user-a');
      await expect(
        client.query('insert into app.crypts (user_id, work_id) values ($1, $2)', ['user-b', workId]),
      ).rejects.toMatchObject({ code: '42501' });
    } finally {
      await client.query('rollback');
    }
  });
});
