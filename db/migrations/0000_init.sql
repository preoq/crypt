-- 0000_init: extensions, schemas, roles, grants, default privileges and the first tables.
--
-- Must be run by an admin role (the DATABASE_URL_MIGRATOR user): it creates extensions and
-- roles. Objects are created under SET ROLE crypt_migrator so default privileges apply.
--
-- Privacy model (CLAUDE.md hard rule 1):
--   crypt_app: usage on auth, app, agent, private, dict
--   crypt_ai : usage on app, agent, dict ONLY. No usage on private, no access to auth.

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ---------------------------------------------------------------- roles
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['crypt_migrator', 'crypt_app', 'crypt_ai'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('CREATE ROLE %I LOGIN', r);  -- no password here; set it out of band
    END IF;
    -- none of the runtime roles may be superuser or bypass RLS
    EXECUTE format('ALTER ROLE %I NOSUPERUSER NOBYPASSRLS NOCREATEROLE NOCREATEDB', r);
  END LOOP;
END $$;

-- ---------------------------------------------------------------- schemas
CREATE SCHEMA IF NOT EXISTS auth    AUTHORIZATION crypt_migrator;
CREATE SCHEMA IF NOT EXISTS app     AUTHORIZATION crypt_migrator;
CREATE SCHEMA IF NOT EXISTS agent   AUTHORIZATION crypt_migrator;
CREATE SCHEMA IF NOT EXISTS private AUTHORIZATION crypt_migrator;
CREATE SCHEMA IF NOT EXISTS dict    AUTHORIZATION crypt_migrator;

REVOKE ALL ON SCHEMA auth, app, agent, private, dict FROM PUBLIC;

GRANT USAGE ON SCHEMA auth, app, agent, private, dict TO crypt_app;
GRANT USAGE ON SCHEMA app, agent, dict TO crypt_ai;
-- Mastra storage and pg-boss create and migrate their own tables in agent.
GRANT CREATE ON SCHEMA agent TO crypt_ai;

-- Explicit, even though PUBLIC was revoked above: the AI role has no path to these schemas.
REVOKE ALL ON SCHEMA auth, private FROM crypt_ai;

-- ---------------------------------------------------------------- default privileges
-- Tables created by crypt_migrator inherit these, so new tables get the right grants.
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_migrator IN SCHEMA auth
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO crypt_app;
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_migrator IN SCHEMA private
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO crypt_app;      -- crypt_app ONLY
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_migrator IN SCHEMA app
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO crypt_app, crypt_ai;
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_migrator IN SCHEMA agent
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO crypt_app, crypt_ai;
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_migrator IN SCHEMA dict
  GRANT SELECT ON TABLES TO crypt_app, crypt_ai;
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_migrator IN SCHEMA auth, private
  GRANT USAGE, SELECT ON SEQUENCES TO crypt_app;
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_migrator IN SCHEMA app, agent
  GRANT USAGE, SELECT ON SEQUENCES TO crypt_app, crypt_ai;

-- Tables that crypt_ai itself creates in agent (Mastra, pg-boss) must stay usable by crypt_app.
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_ai IN SCHEMA agent
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO crypt_app;
ALTER DEFAULT PRIVILEGES FOR ROLE crypt_ai IN SCHEMA agent
  GRANT USAGE, SELECT ON SEQUENCES TO crypt_app;

-- ---------------------------------------------------------------- tables
SET ROLE crypt_migrator;

-- Better Auth (core tables). Only crypt_app can reach these.
CREATE TABLE auth."user" (
  id             text PRIMARY KEY,
  name           text NOT NULL,
  email          text NOT NULL UNIQUE,
  email_verified boolean NOT NULL DEFAULT false,
  image          text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE auth.session (
  id         text PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  token      text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text,
  user_id    text NOT NULL REFERENCES auth."user"(id) ON DELETE CASCADE
);
CREATE INDEX session_user_id_idx ON auth.session (user_id);

CREATE TABLE auth.account (
  id                       text PRIMARY KEY,
  account_id               text NOT NULL,
  provider_id              text NOT NULL,
  user_id                  text NOT NULL REFERENCES auth."user"(id) ON DELETE CASCADE,
  access_token             text,
  refresh_token            text,
  id_token                 text,
  access_token_expires_at  timestamptz,
  refresh_token_expires_at timestamptz,
  scope                    text,
  password                 text,
  created_at               timestamptz NOT NULL DEFAULT now(),
  updated_at               timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX account_user_id_idx ON auth.account (user_id);

CREATE TABLE auth.verification (
  id         text PRIMARY KEY,
  identifier text NOT NULL,
  value      text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX verification_identifier_idx ON auth.verification (identifier);

-- app.* has no foreign keys into auth: crypt_ai has no access to auth, and account deletion
-- is an explicit workflow, not a cascade.
CREATE TABLE app.users_profile (
  user_id      text PRIMARY KEY,
  display_name text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- Shared catalogue of works (not per-user), so no user_id and no RLS.
CREATE TABLE app.works (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title      text NOT NULL,
  author     text NOT NULL,
  kind       text NOT NULL DEFAULT 'book' CHECK (kind IN ('book')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.crypts (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    text NOT NULL,
  work_id    uuid NOT NULL REFERENCES app.works(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, work_id)
);
CREATE INDEX crypts_user_id_idx ON app.crypts (user_id);

-- Private side. Grants come from the private default privileges: crypt_app only.
CREATE TABLE private.private_notes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    text NOT NULL,
  crypt_id   uuid NOT NULL REFERENCES app.crypts(id) ON DELETE CASCADE,
  body       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX private_notes_user_id_idx ON private.private_notes (user_id);

-- ---------------------------------------------------------------- row level security
-- current_setting(..., true) returns NULL when unset, so an unscoped session sees no rows.
ALTER TABLE app.users_profile ENABLE ROW LEVEL SECURITY;
CREATE POLICY users_profile_owner ON app.users_profile
  USING (user_id = current_setting('app.user_id', true))
  WITH CHECK (user_id = current_setting('app.user_id', true));

ALTER TABLE app.crypts ENABLE ROW LEVEL SECURITY;
CREATE POLICY crypts_owner ON app.crypts
  USING (user_id = current_setting('app.user_id', true))
  WITH CHECK (user_id = current_setting('app.user_id', true));

ALTER TABLE private.private_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY private_notes_owner ON private.private_notes
  USING (user_id = current_setting('app.user_id', true))
  WITH CHECK (user_id = current_setting('app.user_id', true));

RESET ROLE;
