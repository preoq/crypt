# apps/web

App-specific notes. The repo-level `CLAUDE.md` still applies.

- Next.js 16 App Router, Tailwind v4 wired to `@crypt/tokens` (`src/app/globals.css` imports the generated theme). Use token classes only (`bg-paper`, `text-ink-quiet`, `border-ink`); no raw hex.
- Data: call the API only through `src/api/client.ts` (the generated `@crypt/contract` client), wrapped in TanStack Query hooks in `src/api/`. No hand-written `fetch` to the API.
- Auth: sign-up, sign-in and sign-out use Better Auth's React client in `src/api/auth-client.ts`. Those endpoints belong to Better Auth, not the contract. Import only `better-auth/react` here; lint blocks the rest.
- Env: public values only, read through `src/env.ts` (literal `process.env.NEXT_PUBLIC_*` so Next inlines them).
- No DB access, no secrets, no business logic. Lint forbids `@crypt/db`, `@crypt/ai`, `@crypt/dictionary` and server SDKs.
- Pages and layouts use default exports (Next requirement); everything else uses named exports.
- Build: `pnpm --filter web build` runs OpenNext and writes `.open-next/worker.js`. `build:next` is the plain Next build that OpenNext calls. `pnpm deploy:web` deploys; do not run it from CI yet.
- Dev: `pnpm --filter web dev` (port 3000); the API must be on `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).
