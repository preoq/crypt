# Crypt v1 · Frontend plan

**Live prototype:** [https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon) · Specs: [design-spec.md](design-spec.md) · [design-system.md](design-system.md) · [components.md](components.md) · [interactions.md](interactions.md) · [graph-spec.md](graph-spec.md) · [accessibility.md](accessibility.md) · [copy.md](copy.md)

How to turn the design into the app. This is a recommendation, not a decree; anything here can change if the backend needs it, but the visual spec cannot.

## Stack

| Concern | Choice | Why |
|---|---|---|
| App | React 19 + TypeScript (strict), Vite, static SPA build | Small footprint; the built `dist/` serves from any container (nginx/Caddy) next to the API, so self-hosting stays simple. |
| Styling | Tailwind + `tokens/tokens.css` | Tailwind v3: `theme.extend = require('./tokens/tailwind.theme.js')`. Tailwind v4: import `tokens.css` and map the variables in an `@theme inline { … }` block. Either way, no raw values in components. |
| Primitives | shadcn/ui (Radix), restyled to the tokens | Gives accessible menus, dialogs and comboboxes for free. Set `--radius: 0`, delete their default colours. Mapping below. |
| Forms | React Hook Form + Zod | Sign in, onboarding, goals, settings. Zod schemas double as API validation. |
| Server state | TanStack Query | Crypts, notes, vocabulary, goals. Optimistic updates for rename, mark done, dismiss link. |
| Routing | TanStack Router (or React Router 7) | Typed params for `/c/:cryptId/...`. |
| Streaming | `fetch` + `ReadableStream` (SSE format) | Answer tokens; cancel with `AbortController` when a new question is sent. |
| 3D | three.js via @react-three/fiber + @react-three/drei | Lazy-loaded route chunk; the rest of the app never pays for it. |
| Markdown | `react-markdown` for reading; a plain `textarea` (or CodeMirror 6, markdown mode) for editing | The note editor is small; don't ship a rich-text editor. |
| Mocks | MSW (Mock Service Worker) with `mock-data/sample.json` | Every state in the spec reachable without a backend. |
| Tests | Vitest + Testing Library; Playwright for visual and axe checks | See *Testing*. |

## shadcn/ui → Crypt components

| shadcn primitive | Crypt component | Restyle notes |
|---|---|---|
| DropdownMenu | Crypt menu (⋯), Account menu | surface, 1.5px ink border, hard shadow, 38px rows, accent only on Delete |
| Command (cmdk) | Command menu ⌘K, Find ⌘O | 560 panel at 18vh, groups as caps labels, Kbd hints |
| Dialog / AlertDialog | Confirm, Upgrade, New crypt, Shortcuts | 440–560 wide, hard shadow, scrim `--scrim`; AlertDialog for deletes (initial focus CANCEL) |
| Popover | Why linked, Add to a goal, Intrigue, `[[` autocomplete anchor | |
| Tooltip | Lock glyph "Private · never read by AI" | surface + ink border, 12px |
| Switch | Toggle | square 40×22, ink knob |
| ToggleGroup | Segmented, Intrigue dial, provider picker | radio semantics |
| Sonner / Toast | Toast | bottom-centre ink pill, 3s, one at a time |
| Skeleton | Skeleton | dashed ruled lines in `--selection`, no shimmer |

Everything else (AskBox, Answer, Flashcard, CryptTile, graphs) is custom; props are in [../components/inventory.ts](../components/inventory.ts).

## Routes

| URL | Page | Prototype link |
|---|---|---|
| `/signin` | S1 | [#s1-signup](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s1-signup) |
| `/welcome/name` · `/ai` · `/instructions` · `/first-crypt` | S2a–d | [#s2a-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2a-empty) |
| `/` | S13 Home | [#s13-mosaic](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic) |
| `/c/:cryptId` | S3 (idle), S5 with `?mode=dict` | [#s3-idle](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle) |
| `/c/:cryptId?q=:question` | S4 answer | [#s4-done](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-done) |
| `/c/:cryptId/notes/:noteId` | S6 | [#s6-view](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-view) |
| `/c/:cryptId/jot` (`/jot/:id` once saved) | S7 | [#s7-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s7-empty) |
| `/c/:cryptId/reading` | S8 | [#s8-list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s8-list) |
| `/c/:cryptId/graph` (`?view=list`) | S9 | [#s9-default](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-default) |
| `/c/:cryptId/vocabulary` | S10 | [#s10-list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s10-list) |
| `/c/:cryptId/flashcards` · `/vocabulary/flashcards` | S12 | [#s12-front](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s12-front) |
| `/vocabulary` (`?crypt=`) | S11 | [#s11-all](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s11-all) |
| `/graph` (`?link=a,b`, `?view=list`) | S14 | [#s14-default](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-default) |
| `/goals` | S15 | [#s15-list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s15-list) |
| `/settings` | S16 | [#s16-default](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-default) |

Overlays are not routes, except Find and Command which may sync `?find=` for back-button friendliness. Signed-out users go to `/signin`; signed-in users who haven't finished onboarding go to the next `/welcome/*` step.

## State

- **Server state** (TanStack Query keys): `['crypts']`, `['crypt', id]`, `['notes', cryptId]`, `['note', id]`, `['vocab', cryptId?]`, `['reading', cryptId]`, `['graph', cryptId]`, `['graph', 'all']`, `['goals']`, `['me']`.
- **URL state:** current crypt, open answer (`q`), dictionary mode (`mode=dict`), graph view (`view=list`), vocab filter, selected link.
- **Local UI state:** sidebar folded (persist in `localStorage`), open overlay, flashcard round (in memory; a round is not saved in v1).
- **User settings** (server): name, provider, instructions, `dictionaryDefault`, `intrigue`, plan, `asksLeft`.
- **Privacy rule in code:** private notes and margin notes live in their own tables/types (`PrivateNote`, `Note.mine`) and are never included in any request body sent to `/ask`. Add a unit test that serialises an ask request from a crypt with private content and asserts it is absent.

## API the UI expects (mock with MSW first)

| Call | Shape |
|---|---|
| `GET /api/me` | user + settings + `asksLeft` |
| `GET /api/crypts` · `POST /api/crypts` `{title, author?, year?}` · `PATCH /api/crypts/:id` `{title?, done?}` · `DELETE /api/crypts/:id` | `Crypt` |
| `GET /api/books/search?q=` | `{title, by, year, cover}[]` (books only) |
| `POST /api/crypts/:id/ask` `{question}` → SSE | events: `title`, `token`, `source`, `reading`, `done` `{noteId | null}`, `error` `{code: 'key_refused' | 'limit' | 'model'}` |
| `GET /api/dictionary/:word?crypt=` | `VocabWord` or 404 (adds to vocabulary on success) |
| `GET/PATCH /api/notes/:id` · `GET /api/crypts/:id/notes` | `Note` |
| `GET/POST/PATCH /api/crypts/:id/private-notes` | `PrivateNote` |
| `GET /api/crypts/:id/reading` | `ReadingItem[]` |
| `GET /api/vocabulary?crypt=` | `VocabWord[]` |
| `GET /api/crypts/:id/graph` · `GET /api/graph` · `DELETE /api/links/:id` | graph payloads per [graph-spec.md](graph-spec.md) |
| `GET/POST/PATCH/DELETE /api/goals` | `Goal` |
| `POST /api/keys/test` `{provider, key}` | `{ok, model?}` |
| `GET /api/crypts/:id/export` | zip download |

Types: [../components/inventory.ts](../components/inventory.ts) (domain section).

## Mock data

`mock-data/sample.json` covers the default states. Add these MSW scenarios (switch with `?scenario=` in dev):

| Scenario | Used by |
|---|---|
| `stream-ok` (title first, then words, source, 2 reading items) | S4 done |
| `stream-unverified` (no `source` event) | S4 unverified |
| `stream-key-refused`, `stream-limit`, `stream-slow` (8s) | S4 error, limit, "Still thinking…" |
| `key-valid` / `key-invalid` | S2b, S16 |
| `pro-user`, `free-user`, `asks-0` | Intrigue, upgrade, limit |
| `new-crypt` (0 notes), `sparse-graph` (2 notes) | S3 new, S9 sparse |
| `empty` (no crypts, vocab, reading, goals) | every empty state |
| `goals-mixed` (complete + overdue) | S15 |
| `book-search` results / none / pending | S2d, new crypt dialog |
| `dict-miss` (`xyz` → 404) | S5 not found |
| `offline` (navigator.onLine false), `server-503` | banner, error page |

## Build order

1. **Foundation:** tokens wired into Tailwind, fonts, focus ring, Button/IconSquare/Chip/TextField/Label, AppShell + Sidebar, FocusView, PreAppShell. Visual-check against [s3-idle](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle) with an empty main area.
2. **Crypt page (the hub):** AskBox, RecentList, S3 idle/new, S5 dictionary, S4 answer with SSE streaming and all six states. This is the product; get it right before anything else.
3. **Notes:** S6 note page (view/edit/margin note/why), S7 jot with `[[` autocomplete, privacy test.
4. **Lists:** S8, S10, S11, S12 flashcards, S15 goals.
5. **Entry:** S1, S2 onboarding, S13 Home, S16 settings, Intrigue + upgrade.
6. **Overlays:** ⋯ menu, ⌘K, ⌘O, account menu, confirm dialogs, toast, offline, error, skeletons, shortcuts sheet, full keyboard map.
7. **Graphs:** S9 and S14 in react-three-fiber with the label placement from `prototype/graph.js`, then the list fallbacks.

## Testing

- **Visual:** Playwright at 1440×900, one test per state, compared against `mockups/<state>.png` (threshold ~2% to allow font hinting differences). Fixtures come from the MSW scenarios above.
- **Accessibility:** run axe (wcag2a, wcag2aa, wcag21aa, wcag22aa) on every state and overlay; zero violations to merge (`scripts/axe.js` shows the setup).
- **Behaviour:** keyboard map (each shortcut, and that single keys don't fire inside fields), streaming cancel, dictionary toggle keeps the typed text, unverified answers aren't saved, private content never reaches `/ask`.
- **Reduced motion:** run the visual suite once with `reducedMotion: 'reduce'`; carets solid, no rotation.

## Performance budget

Initial JS ≤ 150 KB gzipped without the graph chunk; fonts preloaded (5 woff2 files, ~90 KB total); first answer token on screen as soon as the server sends it (no client buffering).
