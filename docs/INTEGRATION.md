# Frontend integration ledger

Every frontend page, section or component that needs the backend but is currently fed fake data has a row here. Add or change the row in the same change as the component. How fake data works: [frontend-spec.md](./frontend-spec.md#fake-data).

| Screen or component | Hook (file) | Contract route | Fixture | Status | Notes |
| --- | --- | --- | --- | --- | --- |

Status is `fake` or `integrated`. A row is never deleted; an integrated row keeps its date and any mismatch found.

## Integrating a row

1. The API route exists, matches the contract, and has tests for the happy path, auth failure, validation failure and another user's data returning 404.
2. The hook calls the generated client in `apps/web/src/lib/api.ts`; the `// FAKE` marker and the fixtures no other hook uses are deleted.
3. Loading, empty and error states are checked against the real responses. Errors show the safe message, never the upstream body.
4. The row is set to `integrated` with the date, and notes any field the contract had to change.