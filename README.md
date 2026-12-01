# Crypt

A desktop web app for readers. While you read a book, you ask a question and get a short, grounded, cited answer. The answer is saved as a note, and notes link up across books.

`CLAUDE.md` is the contract for working in this repo: hard rules, stack, layout, import boundaries and definition of done. Read it first.

## Prerequisites

- Node 22 (`.nvmrc`; `nvm use`)
- pnpm 12 (`npm i -g pnpm@12.25.1`; the `packageManager` field pins it)
- Docker (OrbStack or Docker Desktop) for local Postgres 17 + pgvector

## Setup

```sh
docker compose up -d --wait   # Postgres with the dev roles (crypt_app, crypt_ai, crypt_migrator)
pnpm install
pnpm db:migrate               # schemas, roles, grants, RLS, first tables
pnpm db:seed                  # one user, one work (East of Eden), one crypt
pnpm dev                      # web :3000, api :4000, worker
```

Open <http://localhost:3000>, create an account on `/login`, and you land on `/` showing "Signed in as {name}". The seeded user has no password; sign up with your own.

No `.env` is needed locally: outside production, `packages/config/env.ts` falls back to the docker-compose database URLs and local origins. To override, copy `.env.example` to `.env` and fill in names. Never commit values.

Role passwords for local Postgres are created by `docker/initdb/01-dev-roles.sql` (dev only). Production roles are provisioned out of band; the migration creates them without a password if missing.

## Commands

```sh
pnpm install
pnpm dev                 # docker compose (Postgres) + web + api + worker
pnpm build               # web builds the Cloudflare Workers output (.open-next/)
pnpm typecheck
pnpm lint                # includes import-boundary rules
pnpm test                # Vitest, all packages
pnpm test:privacy        # connects as crypt_ai and asserts every private.* query is denied
pnpm e2e                 # Playwright (starts api and web; needs migrated Postgres)
pnpm eval                # not implemented yet (Phase 0)
pnpm eval:full           # not implemented yet (Phase 0)
pnpm contract:gen        # regenerate OpenAPI + typed client after changing packages/contract
pnpm db:generate         # Drizzle -> SQL migration draft in db/migrations/drafts/
pnpm db:migrate          # apply db/migrations/*.sql to the local database
pnpm db:seed             # sample user, work and crypt
pnpm deploy:web          # build and deploy apps/web to Cloudflare Workers (not run in CI)
```

First e2e run needs a browser: `pnpm --filter @crypt/e2e install:browsers`.

## Layout

See `CLAUDE.md`. Each package has a one-line README. App-specific notes live in `apps/*/CLAUDE.md`.

## Docker

`docker/api.Dockerfile` builds one image for both services: `docker run crypt-api api` or `docker run crypt-api worker` (or set `SERVICE`). Railway config is in `apps/api/railway.json` and `apps/worker/railway.json`.
