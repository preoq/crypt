Crypt is a desktop web app for readers. While you read a book, you ask a question and get a short, grounded, cited answer. The answer is saved as a note. Over time, notes link up across books.

This file is the contract for working in this repo. Read it before every task. If a request conflicts with a rule here, stop and say so; don't work around it. `README.md` documents every directory and how to add things; don't duplicate it here.

Specs (source of truth for behaviour):

- PRD, BRD & MVP spec (screens S1–S16, keyboard shortcuts, entities): <https://claude.ai/artifact/LXEDqd35yZpdke5gGti4yQ>
- Tech stack, repos & deployment: <https://claude.ai/artifact/4DqsRs6WMd23Y1qCP7WTZR>
- Design tokens and UI rules: [docs/design-decisions.md](./docs/design-decisions.md)
- Frontend build guide (screen-to-feature map, fake data, build order): [docs/frontend-spec.md](./docs/frontend-spec.md). Read it before any task in `apps/web`.
- Visual prototype (every screen and state; reference only, see the guide): <https://claude.ai/artifact/C6krdDgeAjafj7BmRHe8Lk>
- Frontend/backend integration ledger: [docs/INTEGRATION.md](./docs/INTEGRATION.md)
- Compromises and open work: [docs/TODO.md](./docs/TODO.md). Read it before every task; see the hard rule below.

## Hard rule: log every compromise in `docs/TODO.md`

No exceptions. In the same change that creates it, add an entry to `docs/TODO.md` for every shortcut, deviation from a spec or the prototype (including a mismatch between the PRD and the prototype), deferred or blocked item, check you could not run or verify, and piece of debt you notice but don't fix. Each entry says what it is, where it lives (file or screen) and what closes it. A compromise that appears only in a chat summary, a PR description or a code comment counts as not logged. Delete an entry in the change that resolves it. A gap that exists only because a hook is fake goes in `docs/INTEGRATION.md` instead; never log it in both. The root `TODO.md` is the owner's sprint backlog, not this log.

## What exists today

Auth (Better Auth), `GET /v1/health`, `GET /v1/me`, a sign-in page and a signed-in page. The repo holds only what runs. There is no worker, no AI, no job queue, no e2e or eval suite, and no design-system, graph or dictionary package. Do not scaffold any of these ahead of need.

## Keep the repo small (strict)

Every file is read by every future session, so each one must earn its place.

1. **Prefer editing to adding.** Before creating a file, folder, package, dependency or abstraction, find the existing place it belongs. If you cannot name the feature that needs it today, do not add it.
2. **No speculative code.** No stubs, placeholders, empty folders, empty barrels, README-per-folder, "for later" config, unused env vars, unused exports, unused dependencies or commented-out code. Delete what you stop using, in the same change.
3. **No duplication (DRY).** Before writing a helper, constant, schema, style string or type, search for it. A second copy is a bug: extract it. Types come from the Zod contract; never retype a response by hand.
4. **A task touches only what it needs.** No drive-by refactors, renames or reformatting. If you spot unrelated debt, log it in `docs/TODO.md`; don't fix it in the same change.
5. **Ask before** adding a dependency, package, service or datastore, widening scope, or changing a rule in this file. Reuse a library or an existing component instead of hand-rolling one (Radix for primitives, TanStack Query for server state, Better Auth for auth).
6. **New docs go in `README.md`**, not in new files. The only docs files besides `README.md` are those in `docs/` linked under Specs above. When you add, move or remove a directory, update the README layout in the same change.
7. **Debuggability:** one obvious place per concern (see Architecture). Dependencies are passed in, never imported as singletons, so any unit can be run with a fake. Errors are typed and carry safe messages; logs carry IDs, counts and error names, never user text.

## Architecture

Monorepo: pnpm workspaces. `apps/api`, `apps/web`, `packages/contract`. A new workspace package needs approval.

**Contract first.** Every endpoint starts as a Zod route in `packages/contract/src/<feature>.ts`, with its path under `/v1`. The API implements it; the web calls it only through the generated client (`apps/web/src/lib/api.ts`). No hand-written `fetch` to the API. After any contract change run `pnpm contract:gen` and commit the output. Breaking changes mean a new `/v2`, not an edit to `/v1`.

**Backend (`apps/api`), feature-based.** One folder per feature in `src/features/<name>/` holding `.routes.ts`, `.repository.ts`, `.schema.ts` and `.test.ts`.
- Routes validate through the contract, throw typed `AppError`s, and contain no SQL.
- Repository pattern for all CRUD: an interface plus a Drizzle implementation. Every query is scoped by `userId` for user-owned data. Routes depend on the interface only.
- Dependency injection by function arguments. Real dependencies are constructed in `src/server.ts` and nowhere else. `createApp(deps)` takes everything it needs, so tests pass fakes and need no database.
- Cross-feature plumbing lives in `src/core/` only (env, db, errors). A feature never imports another feature's routes.
- Env vars are validated with Zod in `src/core/env.ts` and listed (names only) in `.env.example`.

**Database.** One Postgres, Drizzle ORM. Tables are defined in `*.schema.ts` and registered in `src/core/db.ts`. Change the schema, then `pnpm db:generate`, review the SQL, commit it, `pnpm db:migrate`. Never hand-edit an applied migration. Migrations must work with the currently deployed API (expand, deploy, contract). All state lives in this Postgres; no Redis, KV or other datastore.

**Frontend (`apps/web`), feature-based with atomic design inside every feature.** Screens, routes and features are fixed in `docs/frontend-spec.md`; adding one needs approval.
- Every feature in `src/features/<name>/` is self-contained and has its own tiers: `atoms/`, `molecules/`, `organisms/`, `templates/`, `pages/`. Create a tier folder only when it has a file; never leave one empty.
- Anything used by more than one feature lives in `src/shared/` with the same tiers (`shared/atoms`, `shared/molecules`, ...). A feature may import from `shared/`, never from another feature. If two features need the same component, move it to `shared/`.
- Tiers: atom = one element, no logic; molecule = a few atoms with one purpose; organism = a complete section; template = page layout with slots; page = a template filled with organisms. Atoms and molecules never call APIs. Component logic lives in a `use<Component>.ts` hook beside the component. Server state lives in `<name>.api.ts` (TanStack Query hooks) at the feature root.
- `src/app/` holds Next route files only: each is a one-line re-export of a feature page (`export { LoginPage as default } from ...`), plus layout, providers and `globals.css`. Pages are named exports; default exports exist only in `src/app/`.
- apps/web must not import server code (`drizzle-orm`, `pg`, `hono`, root `better-auth`, `@crypt/api`). Lint enforces this; never disable it.
- Tokens only: classes from the `@theme` block in `globals.css`; no raw hex. Follow `docs/design-decisions.md`: 0 border-radius, 1.5px ink borders on interactive elements, accent only for mode or consequence, sentence-case copy with no exclamation marks or emoji, keyboard reachable with a visible focus ring, respect `prefers-reduced-motion`.

## Code conventions

- TypeScript strict. No `any` (use `unknown` plus Zod). No non-null assertions outside tests.
- Validate at every boundary with Zod: HTTP, env, any structured model output.
- Errors: throw typed `AppError`s (`src/core/errors.ts`). The handler maps them to HTTP. Never leak stack traces or upstream bodies.
- Name things after domain terms: crypt, work, aiNote, privateNote, theme, link, vocabEntry, goal, streak, intrigue.
- Named exports only; default exports only for Next pages and layouts.
- Tests sit next to the code (`*.test.ts`). Every bug fix gets a regression test. Every new endpoint gets tests for the happy path, auth failure, validation failure and another user's data returning 404.
- Never commit secrets. `.env*` stays out of git; only `.env.example` (names, no values) is committed.
- Maintain `docs/INTEGRATION.md` whenever you work on a frontend page, section or component that needs the backend and is currently fed fake data. Fake data follows `docs/frontend-spec.md#fake-data`. This keeps the integration tested and documented for later.

## Product rules that bind future work

These have no code today, but any feature that introduces AI, notes or search must follow them. If a task seems to conflict, stop and ask.

1. **No AI ever touches private content.** Private notes, "My note" annotations and `[[ ]]` user links must never reach a model, an embedding, agent memory, a trace, a log, an analytics event or a prompt, BYOK included. The first change that adds AI must also add the database-level separation (a distinct private schema plus a role with no grants on it) and a test proving the AI role is denied. Do not add AI code before that exists.
2. **Grounded and truthful answers.** Every factual claim cites a retrieved passage. With no valid citation the answer is "Couldn't verify this" and no note is saved. Never add spoiler-avoidance logic.
3. **No vendor SDKs in feature code.** Models, search, jobs, files and tracing go through our own interfaces; vendor SDKs are imported only inside an `adapters/` folder.
4. **Use only Mastra's Apache-2.0 parts** if Mastra is adopted: never import from an `ee/` path.
5. **v1 scope is fixed:** books only, desktop web only (at least 1280 px). No reading-position or progress tracking, chapter summaries, spoiler guard or mobile layouts unless the PRD changes.

## Commands and definition of done

Commands are in `README.md`. A task is done only when:

- [ ] `pnpm typecheck && pnpm lint && pnpm test` pass, and you ran them (not assumed).
- [ ] New or changed endpoints are in `packages/contract` under `/v1` and `pnpm contract:gen` output is committed.
- [ ] Schema changes include a committed migration from `pnpm db:generate`, and `pnpm db:migrate` applies cleanly.
- [ ] No new file, dependency, export or env var exists that the change does not use.
- [ ] Nothing is duplicated; the README layout still matches the tree.
- [ ] No secrets, and no user text in logs.
- [ ] `docs/INTEGRATION.md` is updated for any new or changed frontend component that requires integration with the backend.
- [ ] Every compromise, deviation, deferral, unverified check and noticed debt from this change is in `docs/TODO.md`, and entries this change resolved are deleted. Your summary may repeat them, but `docs/TODO.md` is the record.