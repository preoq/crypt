# apps/api

App-specific notes. The repo-level `CLAUDE.md` still applies.

- Entry: `src/server.ts` (env, OTel, Better Auth, Mastra storage init, serve). `src/app.ts` builds the Hono app from dependencies so tests run without a database.
- Routes come from `@crypt/contract`: register them with `app.openapi(route, handler)`. Throw typed `AppError`s; `middleware/error.ts` maps them. Unknown errors become a generic 500 and logs carry the error name only.
- Auth: Better Auth at `/api/auth/*`, tables in the `auth` schema over `appDb`. Google and X are enabled only when their client ID and secret are set. Cookie prefix is `crypt`; set `COOKIE_DOMAIN` in production so `app.<domain>` and `api.<domain>` share the session.
- CORS allows exactly `WEB_ORIGIN` with credentials. Do not widen it.
- Mastra: `src/mastra.ts`, `PostgresStore` in the `agent` schema over `DATABASE_URL_AI`. No agents yet.
- Only `routes/private-notes*`, `routes/export*` and `routes/deletion*` may import `@crypt/db/private` (lint enforces it).
- Vendor SDKs (OpenTelemetry etc.) live under `src/adapters/`.
- Docs: `GET /docs` (Scalar UI) and `GET /openapi.json`, served only when NODE_ENV is not production. The UI loads its script from a CDN.
- Run: `pnpm --filter @crypt/api dev`. Health: `GET /health`.
