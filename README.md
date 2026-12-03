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

Open <http://localhost:3000>, create an account on `/login`, and `/` shows Home, the mosaic of your crypts. No `.env` is needed locally: outside production the API falls back to the dev defaults in `apps/api/src/core/env.ts`. To override, copy `.env.example` to `.env`. Never commit values.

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
    src/app/                 Next route files only (one-line re-exports of feature pages), layout, providers, globals.css (design tokens)
    src/features/<name>/     A self-contained feature, with its own atomic tiers (create only the ones in use)
      atoms/ molecules/        Feature-specific building blocks
      organisms/               Complete sections, with their use<Organism>.ts logic hook beside them
      templates/               Page layouts with slots
      pages/                   Templates filled with organisms (named exports)
      <name>.api.ts            TanStack Query hooks over the generated client
    src/shared/              Used by 2+ features; same tiers as a feature (atoms/, molecules/, ...) plus api.ts, the one generated API client
      templates/AppShell.tsx   The signed-in shell: sidebar (or fold tab), main, new-crypt dialog, sign-in check
      templates/FocusView.tsx  Full-screen view with no sidebar (the graphs, the note page): top bar with back, title, label and actions; Esc goes back unless the page gives it another job
      <name>.api.ts            Query hooks used by several features (me.api.ts holds the sign-in check)
      authClient.ts            Better Auth client and useSignOut (the one non-contract call path)
      useShortcuts.ts          Single-key shortcuts (N, /) that ignore typing, menus and dialogs
      plural.ts                "1 note", "9 notes"
      textLink.ts              Classes for an inline underlined text link
      fixtures.ts              Fake data for hooks marked // FAKE (see docs/INTEGRATION.md); only *.api.ts files import it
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

**A component**: atom = one element with no logic; molecule = a few atoms with one purpose; organism = a complete section (logic in a `use<Organism>.ts` hook beside it); template = a page layout; page = a template filled with organisms. Put it in the feature that uses it. If a second feature needs it, move it to `src/shared/` (same tier). Features never import each other.

## Deploy

- API: Railway builds `apps/api/Dockerfile` (`railway.json` runs `pnpm db:migrate` before each deploy and health-checks `/v1/health`). Set the variables from `.env.example`; production has no defaults.
- Web: `pnpm deploy:web` (OpenNext on Cloudflare Workers).
