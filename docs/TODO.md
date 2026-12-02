# Compromises and open work

Every shortcut, deviation from a spec or the prototype, deferred item, unverified check or known debt, with where it lives and what closes it. Add an entry in the change that creates it; delete it in the change that resolves it. Gaps that exist only because a hook is fake live in [INTEGRATION.md](./INTEGRATION.md), not here. The sprint backlog is the root `TODO.md`.

## Blocked on the backend

- **No "onboarded" flag.** Anyone signed in can open `/onboarding` again, and a reader who quits mid-onboarding lands on `/` at their next log-in. Close: add an onboarded field to `/v1/me` (set by the last onboarding save); `/onboarding` redirects onboarded readers to `/`, and log-in sends readers who haven't onboarded to `/onboarding`. Where: `features/auth/organisms/useAuthForm.ts` (`AFTER_SIGN_IN`, `AFTER_SIGN_UP`), `features/onboarding/pages/OnboardingPage.tsx`.
- **Sign-up sends `name: ''`.** S1 has no name field; S2 step 1 asks for it, but that save is fake, so the name stays blank on the home page. Close: `PATCH /v1/me` goes real (see INTEGRATION.md). Where: `useAuthForm.ts`.
- **Password minimum differs.** The client requires 12 characters on sign-up; Better Auth still accepts 8 (its default). Close: set `emailAndPassword.minPasswordLength: 12` in `apps/api/src/features/auth/auth.ts`, with a test.
- **New crypts open `/`.** S3 doesn't exist. Close: when S3 lands, `cryptPath` in `features/onboarding/pages/useOnboardingPage.ts` returns `/crypts/${cryptId}` (one line).
- **Contract limits are guesses.** Name 80, instructions 2000, key 500, title and search query 200 characters. Close: confirm with product when the routes are implemented. Where: `packages/contract/src/me.ts`, `crypt.ts`.

## Prototype or PRD mismatches (the prototype was followed unless noted)

- **S1 loading:** the PRD says the button label becomes "…"; built as the prototype's blinking caret. Close: update the PRD.
- **S1 server error** (for example a wrong password): the prototype has no state for it; shown as accent text under the fields, like a field error. Close: design confirms or supplies a state.
- **S2 provider squares:** the prototype styles a selected square only for `aria-pressed`, so the checked provider looks unselected. Built with the same ink fill on `aria-checked`. Close: fix the prototype.
- **S1 field-error mock:** the prototype's `#s1-field-error` shows "Use at least 12 characters." for "correct horse", which is 13 characters. Close: fix the mock value.
- **S2 save errors:** the prototype has no error state for onboarding saves; a failed save stays on the step silently. Close: design supplies a state.

## Code debt

- **Duplicate radio-group keyboard logic:** `features/auth` (`onModeKeyDown` in `useAuthForm.ts`) and `features/onboarding/organisms/radioGroup.ts`. Close: move `radioGroup.ts` to `shared/` and use it in auth.
- **Cross-feature import:** `features/me/organisms/useAccountSummary.ts` imports `features/auth/authClient`. Close: move `authClient.ts` to `shared/`.
- **Single-feature code in `shared/`:** `FormField`, `Label` (auth only) and `Heading` (me only). Close: move them into their feature, or leave them once a second feature uses them.
- **Duplicated copy:** "Could not load your account." appears in `features/me/organisms/AccountSummary.tsx` and `features/onboarding/pages/OnboardingPage.tsx`. Close: one shared signed-in gate component.
- **Stale path:** `CLAUDE.md` and `docs/INTEGRATION.md` name `apps/web/src/lib/api.ts`; the client is `apps/web/src/shared/api.ts`. Close: fix both references.
- **Combobox reopen:** after Esc then ArrowDown, the previously active option stays active instead of the first. Close: decide the behaviour and reset in `useBookPicker.ts` if needed.
- **Test with an empty key:** S2's Test button is enabled with an empty key (as in the prototype) and reports "refused". Close: decide whether to disable it or focus the field.
- **No hook render tests:** onboarding and auth logic is tested through pure functions; rendering hooks would need `@testing-library/react` (not approved). Close: approve the package if render-level tests are wanted.

## Unverified

- **Enter submits S1:** the browser tool's synthetic Enter can't trigger implicit form submission, so it was checked by click and native form semantics only.
- **Pressed and reduced-motion states (S1, S2):** checked in the stylesheet, not seen in a browser.
- **S2 Tab order with an own key:** not stepped through in a browser, because a password-manager extension blocks automation on the key field; the order follows the DOM.
