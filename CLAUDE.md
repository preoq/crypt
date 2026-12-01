Crypt is a desktop web app for readers. While you read a book, you ask a question and get a short, grounded, cited answer. The answer is saved as a note. Over time, notes link up across books.

This file is the contract for working in this repo. Read it before every task. If a request conflicts with a Hard rule, stop and say so; don't work around it.

Specs (source of truth for behaviour):

PRD, BRD & MVP spec: <https://claude.ai/artifact/LXEDqd35yZpdke5gGti4yQ>
Tech stack, repos & deployment: <https://claude.ai/artifact/4DqsRs6WMd23Y1qCP7WTZR>
UI mockups and design-system exports: design/
Hard rules (never break these)
No AI ever touches private content. Private notes, "My note" annotations and [[ ]] user links live in the private schema. They must never reach a model, an embedding, agent memory, a trace, a log, an analytics event or a prompt. That includes BYOK requests.
packages/ai, apps/worker and anything they import must never import packages/db/private.
Only the API's private-note CRUD, export and account-deletion routes may use privateDb.
If a task seems to need private content in an AI path, stop and ask.
Grounded and truthful answers. Every factual claim in an answer cites a passage that Retriever returned. With no valid citation, the answer is "Couldn't verify this" and no note is saved. A question about the plot gets a truthful answer at every Intrigue level. Never add spoiler-avoidance logic.
Contract first. Every endpoint starts as a Zod schema in packages/contract. The API implements it; apps/web calls it only through the generated client. No hand-written fetch to the API.
No vendor SDKs in feature code. Models go through ModelGateway, search through Retriever, jobs through JobQueue, files through BlobStore, tracing through Tracer. Vendor SDKs are imported only inside their adapter folder.
All state lives in our Postgres. That includes Mastra memory, workflow snapshots, the job queue and auth sessions. Don't add Redis, KV stores, Cloudflare D1/KV or any other datastore.
Use only Mastra's Apache-2.0 parts. Never import from any ee/ path, and never depend on Mastra's hosted platform.
v1 scope is fixed. Books only, desktop web only (≥1280 px). Don't build these unless the PRD changes:
reading-position or progress tracking (pages, chapters, % read)
a chapter-summary feature
a spoiler guard
mobile layouts
Never commit secrets. .env* stays out of git. Only .env.example is committed, with names and no values.
Stack
Area Choice
Language TypeScript (strict) everywhere; Python only in the separate crypt-dictionary repo
Monorepo pnpm workspaces + Turborepo
Front end Next.js 16 (App Router), React, Tailwind (tokens only), Radix UI, TanStack Query, CodeMirror 6, react-force-graph-3d
API Hono on Node 22, REST + SSE
Auth Better Auth (email + password, Google, X), in the API
Agents Mastra: agents, tools, workflows, memory, skills, evals; AI SDK provider packages under ModelGateway
Database Postgres 17 + pgvector, Drizzle ORM, SQL migrations
Jobs pg-boss in apps/worker, which runs Mastra workflows
Observability OpenTelemetry → Langfuse; Sentry; PostHog
Hosting apps/web → Cloudflare Workers; apps/api + apps/worker + Postgres → Railway (one Docker image, two start commands)
Tests Vitest, Playwright, Mastra evals
Layout
apps/
  web/            Next.js front end (no secrets, no business logic, no DB access)
  api/            Hono: auth, REST, SSE /ask, Paddle webhooks, Mastra instance
  worker/         pg-boss consumers → Mastra workflows (link worker, export, deletion, backups)
packages/
  contract/       Zod schemas → OpenAPI → typed client   ← start every endpoint here
  ai/
    agents/       answer agent, theme agent
    workflows/    link worker, export, account deletion
    tools/        searchWeb, fetchPage, lookupWork, searchMyAiNotes
    skills/       SKILL.md folders (grounded-answer, disambiguation, theme-extraction, intrigue-*)
    gateway/      ModelGateway (provider registry, BYOK), Retriever adapters (exa, tavily, brave)
  db/
    app/          Drizzle schema + appDb / aiDb (AI-readable side)
    private/      Drizzle schema + privateDb (private side)
  dictionary/     lookup + lemmatisation (dict schema), no model calls
  tokens/         design tokens → CSS variables + Tailwind theme
  ui/             components
  graph/          3D graphs + list-view fallback
  config/         tsconfig, ESLint (import boundaries), Prettier
db/migrations/    SQL: schemas, roles, grants, RLS, extensions, indexes
evals/            datasets + runner (grounding, truthfulness, ambiguity, links)
e2e/              Playwright
docker/           api.Dockerfile, docker-compose.yml
design/           mockups, design-system exports
Import boundaries (enforced by ESLint and CI; never disable the rule)
Package May import Must not import
apps/web contract, ui, graph, tokens db/*, ai, dictionary, any server SDK
apps/api everything — (db/private only in private-note, export and deletion routes)
apps/worker ai, db/app, dictionary, contract db/private
packages/ai db/app, contract, dictionary db/private
ui, graph, tokens each other, contract types db/*, ai
Commands
pnpm install
pnpm dev                 # docker compose (Postgres) + web + api + worker + Mastra dev studio
pnpm build
pnpm typecheck
pnpm lint                # includes import-boundary rules
pnpm test                # Vitest, all packages
pnpm test:privacy        # connects as crypt_ai and asserts every private.* query is denied
pnpm e2e                 # Playwright against the docker compose stack
pnpm eval                # eval subset (fast); pnpm eval:full for the nightly suite
pnpm contract:gen        # regenerate OpenAPI + typed client after changing packages/contract
pnpm db:generate         # Drizzle → SQL migration draft in db/migrations/
pnpm db:migrate          # apply migrations to the local database
pnpm db:seed             # sample crypts, notes, vocab (books only)
Before saying a task is done, run pnpm typecheck && pnpm lint && pnpm test. Also run pnpm test:privacy if you touched db, ai or worker, and pnpm eval if you touched packages/ai.

How to do common tasks
Add an API endpoint
Add request/response Zod schemas and the route definition in packages/contract/src/<area>.ts.
Run pnpm contract:gen.
Implement the handler in apps/api/src/routes/<area>.ts. Validate with the contract schema, authenticate with Better Auth middleware, and scope every query by userId.
Pick the right DB client:
appDb for normal CRUD
aiDb only inside agent flows
privateDb only for private notes, export or deletion
Write a Vitest test for the handler (happy path, auth failure, validation failure, and another user's data → 404).
Call it from apps/web through the generated client, wrapped in a TanStack Query hook in apps/web/src/api/.
Change the database
Edit the Drizzle schema in packages/db/app or packages/db/private, then run pnpm db:generate.
Write roles, grants, RLS policies and extensions as hand-written SQL in the same migration.
Expand → deploy → contract. A migration must work with the currently deployed API. Never rename or drop a column in the same release that stops using it.
Every new table in private gets grants for crypt_app only. Every new table in app/agent gets grants for both roles, plus an RLS policy on user_id = current_setting('app.user_id').
Run pnpm db:migrate && pnpm test:privacy.
Add or change an agent, tool or prompt
Agents live in packages/ai/agents/, tools in packages/ai/tools/, workflows in packages/ai/workflows/.
Prompt text lives in packages/ai/skills/<name>/SKILL.md (Agent Skills format: frontmatter name + description, body = instructions, optional references/). Don't inline long prompts in TypeScript.
Get models only from ModelGateway.forRequest({ userId, purpose }). It resolves Crypt Cloud or BYOK (Anthropic, OpenAI, Gemini, DeepSeek, OpenCode Zen). Background purposes (themes, embeddings, link-reason) always use Crypt's fixed models.
Get search only from Retriever.search(). Never call Exa, Tavily or Brave directly.
The answer agent has a step cap of 4 and may call searchWeb at most twice. Keep answers to 2–4 sentences.
Any tool that changes user data must set requireApproval: true (human in the loop).
Agent memory (threads, working memory, semantic recall) is built from AI notes and vocabulary only.
Every prompt or model change needs pnpm eval passing. Add eval cases in evals/ for new behaviour.
Prompt layering for answers (in this priority order)
Fixed grounding and truthfulness rules (skills/grounded-answer)
Crypt context (work title, author, kind)
Retrieved passages with IDs
Intrigue style block (skills/intrigue-plain|warm|storyteller); this changes voice only, never facts or retrieval
The user's custom instructions, in a fenced block that can't override 1–4
Add a background job
Define the job name and payload schema in packages/contract/src/jobs.ts.
Enqueue through JobQueue.enqueue(). Use a singletonKey per user for anything that can burst (link worker).
Implement as a Mastra workflow in packages/ai/workflows/ and register the consumer in apps/worker.
Jobs must be idempotent and safe to retry.
Build UI
Match the mockups in design/.
Tokens only. Use paper, surface, ink, ink-quiet, rule, accent and the cover palette. No raw hex values in components.
0 border-radius everywhere. 1.5 px ink borders on interactive elements. The hard offset shadow is only for hero elements (ask box, pen button, auth card, first-crypt search, flashcard).
Accent (rust red) means "mode or consequence" only: dictionary mode, the submit arrow, other-crypt graph nodes, destructive actions. Never use it for decoration.
Type: a condensed serif for display and titles, monospace for body, UI and labels; labels are ALL CAPS with wide letter-spacing.
No badges, red dots, notifications, feeds or countdowns.
Use Radix primitives for menus, dialogs and popovers. Everything must be keyboard reachable, with a visible focus ring. Respect prefers-reduced-motion.
Private content always shows the lock glyph and "Private · never read by AI".
Copy: sentence case, no exclamation marks, no emoji.
Code conventions
TypeScript strict; no any (use unknown + Zod). No non-null assertions outside tests.
Validate at every boundary with Zod: HTTP, jobs, model structured output, env vars (packages/config/env.ts).
Errors: throw typed AppErrors (NotFound, Forbidden, Validation, QuotaExceeded, UpstreamFailed). The API maps them to HTTP codes. Never leak stack traces or upstream error bodies to the client.
Every query is scoped by userId. A missing scope is a bug, even with RLS on.
Logs and traces carry IDs and counts, never note text, private or not.
Name things after domain terms: crypt, work, aiNote, privateNote, theme, link, vocabEntry, goal, streak, intrigue.
Small files, named exports, no default exports except Next.js pages and layouts.
Tests sit next to the code (*.test.ts). Every bug fix gets a regression test.
Environment variables
Defined and validated in packages/config/env.ts; listed (no values) in .env.example.

For design decisions, refer to [design-decisions](./docs/design-decisions.md)

Variable Used by
DATABASE_URL_APP api (role crypt_app)
DATABASE_URL_AI api agent routes, worker (role crypt_ai)
BYOK_MASTER_KEY api (envelope encryption of provider keys)
BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID/SECRET, X_CLIENT_ID/SECRET api
CRYPT_CLOUD_**API_KEY api, worker (Crypt Cloud models)
EXA_API_KEY, TAVILY_API_KEY, BRAVE_API_KEY api, worker (Retriever adapters)
PADDLE**, RESEND_API_KEY api
LANGFUSE_*, SENTRY_DSN, OTEL_EXPORTER_OTLP_ENDPOINT api, worker
R2_* worker (exports, backups)
NEXT_PUBLIC_API_URL, NEXT_PUBLIC_POSTHOG_KEY web (public values only)
The worker never gets DATABASE_URL_APP.

Definition of done
[ ] Behaviour matches the PRD (feature IDs F1–F22) and the mockups.
[ ] pnpm typecheck && pnpm lint && pnpm test pass.
[ ] pnpm test:privacy passes if db, ai or worker changed.
[ ] pnpm eval passes if packages/ai changed.
[ ] New endpoints exist in packages/contract and the client is regenerated.
[ ] Migrations are expand-safe and include grants and RLS.
[ ] No new datastore, no vendor SDK outside an adapter, no ee/ import.
[ ] No secrets, no private text in logs, traces or analytics.
[ ] UI uses tokens only and is keyboard accessible.
When unsure
Ask before you:

add a dependency or a new service
touch the privacy boundary
change prompt-layer order or grounding rules
widen v1 scope
Prefer the smallest change that meets the spec.
