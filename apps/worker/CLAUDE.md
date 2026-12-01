# apps/worker

App-specific notes. The repo-level `CLAUDE.md` still applies.

- Entry: `src/main.ts`. Runs pg-boss over `DATABASE_URL_AI` with tables in the `agent` schema (`createSchema: false`; the migration owns the schema).
- pg-boss is imported only in `src/adapters/pg-boss/`. Everything else uses the `JobQueue` interface.
- The worker never gets `DATABASE_URL_APP` and must never import `@crypt/db/private`, directly or through `packages/ai`.
- Job names and payload schemas live in `packages/contract/src/jobs.ts`. Validate payloads again in the consumer. Jobs must be idempotent and safe to retry; use a per-user `singletonKey` for anything that can burst.
- In dev the worker enqueues one `noop` job at startup so you can see it run.
- Logs carry job IDs and counts only, never note text.
- Run: `pnpm --filter @crypt/worker dev`. Same Docker image as the API: `docker run crypt-api worker`.
