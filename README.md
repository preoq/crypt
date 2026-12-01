# Crypt

A desktop web app for readers: ask a question while you read a book, get a short, grounded, cited answer, saved as a note. Specs are linked from `CLAUDE.md`. Today the repo ships auth (email and password, optional Google and X), a `/v1/me` endpoint and a sign-in page. Nothing else exists yet.

## Setup

Needs Node 22 (`nvm use`), pnpm 12 (`npm i -g pnpm@12.25.1`) and Docker.

```sh
pnpm install
docker compose up -d --wait   # Postgres 17 on :5432
pnpm db:migrate               # apply apps/api/drizzle/*.sql
pnpm dev                      # web :3000, api :4000 (API docs at :4000/docs)
```

Open <http://localhost:3000>, create an account on `/login`, and `/` shows "Signed in as {name}". No `.env` is needed locally: outside production the API falls back to the dev defaults in `apps/api/src/core/env.ts`. To override, copy `.env.example` to `.env`. Never commit values.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Postgres + web + api |
| `pnpm build` | Cloudflare Workers build of the web app |
| `pnpm typecheck` / `pnpm lint` / `pnpm test` | The three checks that must pass before any change is done |
| `pnpm contract:gen` | Regenerate the typed client after editing `packages/contract` |
| `pnpm db:generate` | Diff the `*.schema.ts` files against the last migration and write new SQL to `apps/api/drizzle/` (like `alembic revision --autogenerate`) |
| `pnpm db:migrate` | Apply pending migrations (like `alembic upgrade head`) |
| `pnpm deploy:web` | Build and deploy the web app to Cloudflare |

## Layout

```
apps/
  api/                       Hono API on Node. Every route lives under /v1.
    src/server.ts            Composition root: builds the real dependencies and starts the server
    src/app.ts               createApp(deps): middleware + registers each feature's routes
    src/core/                Cross-feature plumbing: env.ts (validated env), db.ts (Drizzle client + schema registry), errors.ts (AppError + handler)
    src/features/<name>/     One folder per feature
      <name>.routes.ts         HTTP handlers; depend on interfaces, never on Drizzle
      <name>.repository.ts     Interface + Drizzle implementation for CRUD
      <name>.schema.ts         Drizzle tables (picked up by db:generate)
      <name>.test.ts           Tests, with in-memory fakes for repositories
    drizzle/                 Generated SQL migrations (commit them)
    Dockerfile, railway.json Deploy to Railway
  web/                       Next.js 16 (App Router) on Cloudflare Workers
    src/app/                 Routes only: thin pages that compose organisms, plus layout and providers
    src/components/atoms/    Button, Input, Label, Heading (no logic)
    src/components/molecules/  FormField (label + input)
    src/features/<name>/     Organisms and everything feature-specific: <Organism>.tsx, use<Organism>.ts (logic), <name>.api.ts (TanStack Query hooks)
    src/lib/api.ts           The one generated API client
packages/
  contract/                  Zod schemas -> OpenAPI -> typed client, shared by api and web
    src/<name>.ts              One file per endpoint group
    src/openapi.ts             The list of routes the OpenAPI document is built from
    src/generated/schema.d.ts  Generated; never edit
compose.yaml                 Local Postgres
eslint.config.js             Lint rules, including "web must not import server code"
tsconfig.base.json           Shared TypeScript settings
.github/workflows/ci.yml     typecheck, lint, test, generated files up to date, migrations apply
```

## How to add things

**An endpoint** (say `GET /v1/notes`):
1. `packages/contract/src/notes.ts`: Zod schemas and `createRoute({ path: '/v1/notes', ... })`. Add the route to `routes` in `openapi.ts` and export it from `index.ts`.
2. `pnpm contract:gen`.
3. `apps/api/src/features/notes/`: `notes.repository.ts` (interface plus Drizzle implementation), `notes.routes.ts` (`app.openapi(route, handler)`, taking its dependencies as arguments), `notes.test.ts`.
4. Wire it in `app.ts` (register routes) and `server.ts` (construct the repository). Nothing else constructs real dependencies.
5. Web: `apps/web/src/features/notes/notes.api.ts` with a TanStack Query hook that calls `api.GET('/v1/notes')`.

**A table**: edit or add `apps/api/src/features/<name>/<name>.schema.ts`, register it in `core/db.ts`, run `pnpm db:generate`, review the SQL, commit it, run `pnpm db:migrate`. Never hand-edit an applied migration.

**A component**: a single element with no logic is an atom. A few atoms with one purpose is a molecule. Both are shared, so they live in `src/components/`. A complete section of UI is an organism and lives in its feature folder, with its logic in a `use<Organism>.ts` hook next to it.

## Deploy

- API: Railway builds `apps/api/Dockerfile` (`railway.json` runs `pnpm db:migrate` before each deploy and health-checks `/v1/health`). Set the variables from `.env.example`; production has no defaults.
- Web: `pnpm deploy:web` (OpenNext on Cloudflare Workers).
