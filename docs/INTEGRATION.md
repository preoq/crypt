# Frontend integration ledger

Every frontend page, section or component that needs the backend but is currently fed fake data has a row here. Add or change the row in the same change as the component. How fake data works: [frontend-spec.md](./frontend-spec.md#fake-data).

| Screen or component | Hook (file) | Contract route | Fixture | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| S2 steps 1 and 3: save name, save instructions | `useUpdateMe` (`features/onboarding/onboarding.api.ts`) | `PATCH /v1/me` | none | fake | Updates the cached `me` name, which the next `/v1/me` refetch overwrites until this is real. No save-error UI yet (the prototype shows none): a failed save stays on the step. |
| S2 step 2: save AI choice and key | `useSaveAiChoice` (`features/onboarding/onboarding.api.ts`) | `PUT /v1/me/ai` | none | fake | The key is a secret: request body only, `gcTime: 0`, state cleared when the step is left. The API must store it encrypted and never return it. |
| S2 step 2: test key | `useTestKey` (`features/onboarding/onboarding.api.ts`) | `POST /v1/me/ai/test` | `testedKeyModel` | fake | ~800 ms; any key not starting with `sk-` fails. The real response's `model` names the vendor's model. |
| S2 step 4: book search | `useBookSearch` (`features/onboarding/onboarding.api.ts`) | `GET /v1/books?q=` | `books` | fake | ~400 ms; filters the fixture by title. A real search may want debouncing. |
| S2 step 4: create crypt | `useCreateCrypt` (`shared/crypts.api.ts`) | `POST /v1/crypts` | none | fake | Adds to the `crypts` query cache; persists nothing. Picks `rust` when no cover is given. Navigates to `/` until S3 exists (`cryptPath` in `useOnboardingPage.ts`). |

Status is `fake` or `integrated`. A row is never deleted; an integrated row keeps its date and any mismatch found.

## Integrating a row

1. The API route exists, matches the contract, and has tests for the happy path, auth failure, validation failure and another user's data returning 404.
2. The hook calls the generated client in `apps/web/src/lib/api.ts`; the `// FAKE` marker and the fixtures no other hook uses are deleted.
3. Loading, empty and error states are checked against the real responses. Errors show the safe message, never the upstream body.
4. The row is set to `integrated` with the date, and notes any field the contract had to change.