# Frontend build guide

Read this before any task in `apps/web`. It says where each screen goes, how to feed it fake data, and in what order to build. It does not repeat `CLAUDE.md` or `docs/design-decisions.md`; if they disagree with this file, they win.

## Sources, in order of authority

1. `CLAUDE.md` rules.
2. PRD screen map (S1–S16), keyboard shortcuts and entities: behaviour and copy.
3. `docs/design-decisions.md`: tokens and UI rules.
4. Prototype: how it looks and which states exist.

Prototype: <https://claude.ai/artifact/C6krdDgeAjafj7BmRHe8Lk>. In `app.js`, the `ROUTES` table lists every state of every screen (for example `s4: thinking, streaming, done, unverified, model-error, limit`). Build each state a screen lists, including loading, empty and error. If the prototype cannot be opened, stop and ask; don't guess the design.

The prototype is reference, not source to copy. Do not port its review bar, hash router, `ROUTES` table, `?shot` mode or `styles.css`. Rebuild with Tailwind classes from the `@theme` block. Port only:

- `icons.js` into one `shared/atoms/Icon.tsx`. No icon library.
- the entries of `data.js` that a built screen needs, into `shared/fixtures.ts` (see Fake data).
- `graph.js`: decided in the S9 task: its layout, camera and label-placement maths are ported as-is (`features/graph/organisms/`), and the drawing is WebGL with react-three-fiber.

Tokens: before using one, check `@theme` in `globals.css`. If the prototype's `tokens.css` has one a screen needs and `@theme` lacks (for example `--cover-*`, `--shadow-hard`), add that one token. Never paste the file.

## Where things go

These are the only features and routes. Adding one needs approval; if approved, update this table in the same change. Route files in `src/app/` are one-line re-exports; `error.tsx` may also carry `'use client'`.

| Screens | Feature | Route |
| --- | --- | --- |
| S1 sign in | `auth` (exists; edit, don't add) | existing |
| S2 onboarding, 4 steps | `onboarding` | `/onboarding` (the steps are state in one page) |
| S13 home | `home` | the existing signed-in page becomes Home |
| S3 idle, S4 answer, S5 dictionary | `crypt` | `/crypts/[cryptId]` (three states of one page) |
| S8 further reading | `crypt` | `/crypts/[cryptId]/reading` |
| S6 note, S7 jot | `note` | `/crypts/[cryptId]/notes/[noteId]`, `/crypts/[cryptId]/notes/new` |
| S10 vocabulary, S12 flashcards | `vocabulary` | `/crypts/[cryptId]/vocabulary`, `/crypts/[cryptId]/flashcards` |
| S11 all vocabulary | `vocabulary` | `/vocabulary` |
| S9 crypt graph, S14 all-crypts graph | `graph` | `/crypts/[cryptId]/graph`, `/graph` |
| S15 goals | `goals` | `/goals` |
| S16 settings | `settings` | `/settings` |

Shared (`src/shared/`, because several features use them): `AppShell` and `FocusView` templates, `Sidebar`, `Icon`, account menu, command menu and find (⌘K, ⌘O), `ConfirmDialog`, `Toast`, `UpgradeSheet`, `IntrigueDial`, the offline banner, and `crypts.api.ts` (crypt list and create, used by the sidebar, home and onboarding). The crypt menu, new-crypt dialog and ask box belong to `crypt`. Per-crypt content queries are in `features/crypt/crypt.api.ts`.

Use Radix for menus, dialogs and tooltips, as `CLAUDE.md` says. Any new package, including for the command menu, markdown editor or graph, needs approval first: name it and say why.

## Fake data

Until the API exists, screens run on fixtures. Keep the seam in one place.

1. Contract first, even for fake data. Add the Zod schema and `/v1` route to `packages/contract/src/<feature>.ts`, shaped by the PRD entities, and run `pnpm contract:gen`. Do not implement the API route until its integration task.
2. All fixtures live in `apps/web/src/shared/fixtures.ts`, typed from the contract. Add entries only when a screen needs them.
3. Components never import fixtures. Only the feature's `<name>.api.ts` hooks do, so integrating changes that one file.
4. Fake hooks mark themselves with `// FAKE: see docs/INTEGRATION.md`. Fake mutations (ask, create crypt, save note) update the TanStack Query cache and persist nothing across reloads.
5. Every fake hook gets a row in `docs/INTEGRATION.md` in the same change. When a hook goes real, update the row and delete the fixtures nothing else uses.

## Rules the screens must respect

- Private note text appears only in the notes endpoints and the UI. It is never logged, put in an error message, or sent to analytics. Do not add Sentry, PostHog or any analytics without approval. Every private surface (S6 "My note", S7 jot, the lock tooltip) shows the lock and "Private · never read by AI".
- Do not build: reading position or progress, chapter summaries, spoiler options, mobile layouts, or the S13 kind-filter row (the prototype's `filters-dormant` state).
- Prototype bug: its unverified state (`s4-unverified`) has a "Save it anyway" button. Do not build it. With no valid citation the answer reads "Couldn't verify this · not saved" and no note exists.
- The upgrade sheet and the Pro lock are UI only. No payment provider without approval.
- Copy comes from the PRD and prototype, then passes the `design-decisions.md` copy rules (sentence case, no exclamation marks or emoji).
- Keyboard: implement the PRD shortcut table (⌘K, ⌘O, `/`, ⌘D, ⌘J, `N`, Esc, Space, 1, 2). Every control is reachable and shows the focus ring.

## Build order

Follow the PRD phases. One task is one row below; do not start the next until the definition of done passes.

1. Core loop: `AppShell`, `Sidebar`, `Icon`; `onboarding`; `crypt` (S3, S4, S5, crypt menu, new-crypt dialog); `note` view only (S6 without edit).
2. Own and keep: `note` edit and annotation, S7 and ⌘O find; S8; `vocabulary` (S10, S11, S12); `settings`, including the own-key flow.
3. Connect: `home` mosaic (S13); `graph` (S9, S14) and the "why linked" popover. The graph uses `three` and `@react-three/fiber` (approved in the S9 task); S14 reuses them.
4. Keep going and pay: `goals` and streak line, `IntrigueDial`, `UpgradeSheet`, the ask-limit state.