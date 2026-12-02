# Frontend integration ledger

Every frontend page, section or component that needs the backend but is currently fed fake data has a row here. Add or change the row in the same change as the component. How fake data works: [frontend-spec.md](./frontend-spec.md#fake-data).

| Screen or component | Hook (file) | Contract route | Fixture | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| S2 steps 1 and 3: save name, save instructions | `useUpdateMe` (`features/onboarding/onboarding.api.ts`) | `PATCH /v1/me` | none | fake | Updates the cached `me` name, which the next `/v1/me` refetch overwrites until this is real. No save-error UI yet (the prototype shows none): a failed save stays on the step. |
| S2 step 2: save AI choice and key | `useSaveAiChoice` (`features/onboarding/onboarding.api.ts`) | `PUT /v1/me/ai` | none | fake | The key is a secret: request body only, `gcTime: 0`, state cleared when the step is left. The API must store it encrypted and never return it. |
| S2 step 2: test key | `useTestKey` (`features/onboarding/onboarding.api.ts`) | `POST /v1/me/ai/test` | `testedKeyModel` | fake | ~800 ms; any key not starting with `sk-` fails. The real response's `model` names the vendor's model. |
| S2 step 4 and the new-crypt dialog: book search | `useBookSearch` (`shared/books.api.ts`) | `GET /v1/books?q=` | `books` | fake | ~400 ms; filters the fixture by title. A real search may want debouncing. |
| S2 step 4 and the new-crypt dialog: create crypt | `useCreateCrypt` (`shared/crypts.api.ts`) | `POST /v1/crypts` | none | fake | Adds to the crypt-list cache (loading it first); persists nothing. Picks `rust` when no cover is given; `noteCount` 0, `done` false. Both callers then open `/crypts/{id}`. |
| Sidebar crypt list (S3 and every AppShell page) | `useCrypts` (`shared/crypts.api.ts`) | `GET /v1/crypts` | `crypts` | fake | ~500 ms. `staleTime: Infinity` only while fake (a refetch would undo session edits); use the default once real. Create, rename, mark done and delete all update this cache. |
| S3 crypt page | `useCrypt` (`features/crypt/crypt.api.ts`) | `GET /v1/crypts/{cryptId}` | `crypts`, `cryptCounts` | fake | ~500 ms (the skeleton shows meanwhile). Reads the list cache; a 404 must map to `null`, which calls `notFound()`. Word and reading-link counts feed the delete confirmation. |
| S3 Recent | `useRecentNotes` (`features/crypt/crypt.api.ts`) | `GET /v1/crypts/{cryptId}/recent` | `recentNotes` | fake | ~500 ms. Only East of Eden has entries; links go to `/crypts/{cryptId}/notes/{noteId}` (S6, not built). Must never list private notes. |
| S3 rename, mark as done | `useUpdateCrypt` (`features/crypt/crypt.api.ts`) | `PATCH /v1/crypts/{cryptId}` | none | fake | Updates this crypt's cache and the list. No error UI (the prototype shows none): a failed rename just closes the field; a failed mark-as-done shows no toast. |
| S3 delete crypt | `useDeleteCrypt` (`features/crypt/crypt.api.ts`) | `DELETE /v1/crypts/{cryptId}` | none | fake | Removes the crypt from the list, then opens `/`; its own queries are dropped once the page unmounts (`forgetCrypt`). No error UI. |

Status is `fake` or `integrated`. A row is never deleted; an integrated row keeps its date and any mismatch found.

## Integrating a row

1. The API route exists, matches the contract, and has tests for the happy path, auth failure, validation failure and another user's data returning 404.
2. The hook calls the generated client in `apps/web/src/lib/api.ts`; the `// FAKE` marker and the fixtures no other hook uses are deleted.
3. Loading, empty and error states are checked against the real responses. Errors show the safe message, never the upstream body.
4. The row is set to `integrated` with the date, and notes any field the contract had to change.