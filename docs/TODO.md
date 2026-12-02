# Compromises and open work

Every shortcut, deviation from a spec or the prototype, deferred item, unverified check or known debt, with where it lives and what closes it. Add an entry in the change that creates it; delete it in the change that resolves it. Gaps that exist only because a hook is fake live in [INTEGRATION.md](./INTEGRATION.md), not here. The sprint backlog is the root `TODO.md`.

## Blocked on the backend

- **No "onboarded" flag.** Anyone signed in can open `/onboarding` again, and a reader who quits mid-onboarding lands on `/` at their next log-in. Close: add an onboarded field to `/v1/me` (set by the last onboarding save); `/onboarding` redirects onboarded readers to `/`, and log-in sends readers who haven't onboarded to `/onboarding`. Where: `features/auth/organisms/useAuthForm.ts` (`AFTER_SIGN_IN`, `AFTER_SIGN_UP`), `features/onboarding/pages/OnboardingPage.tsx`.
- **Sign-up sends `name: ''`.** S1 has no name field; S2 step 1 asks for it, but that save is fake, so the account row (sidebar and Home footer) shows the email instead (truncated with an ellipsis in the sidebar; the prototype shows neither). Close: `PATCH /v1/me` goes real (see INTEGRATION.md), then drop the email fallback. Where: `useAuthForm.ts`, `shared/organisms/AccountMenu.tsx`.
- **Password minimum differs.** The client requires 12 characters on sign-up; Better Auth still accepts 8 (its default). Close: set `emailAndPassword.minPasswordLength: 12` in `apps/api/src/features/auth/auth.ts`, with a test.
- **Contract limits are guesses.** Name 80, instructions 2000, key 500, title and search query 200, question 500, looked-up word 100 characters. Close: confirm with product when the routes are implemented. Where: `packages/contract/src/me.ts`, `crypt.ts`.
- **Lookup contract assumptions.** `POST /v1/crypts/{cryptId}/lookup` (a found word is saved, so not a GET); not found is a 200 result, not a 404; the result's count is named `wordCount`, after `CryptDetail.wordCount` which it replaces in the cache (the S5 brief called it `vocabCount`); the dictionary source is a free-text name. Close: confirm when the route is implemented, and update the PRD entities. Where: `packages/contract/src/crypt.ts`.
- **Ask contract assumptions.** A source's `span` is taken to be the cited passage as a reader would write it ("4:1–16"), and S4 shows "title span". Further reading sits beside the note in the ask result (the PRD entity has no such field) and carries `initials`, which the PRD's ReadingItem lacks. Close: confirm both when `POST /v1/crypts/{cryptId}/ask` is implemented, and update the PRD entities. Where: `packages/contract/src/crypt.ts`.

## Prototype or PRD mismatches (the prototype was followed unless noted)

- **S1 loading:** the PRD says the button label becomes "…"; built as the prototype's blinking caret. Close: update the PRD.
- **S1 server error** (for example a wrong password): the prototype has no state for it; shown as accent text under the fields, like a field error. Close: design confirms or supplies a state.
- **S2 provider squares:** the prototype styles a selected square only for `aria-pressed`, so the checked provider looks unselected. Built with the same ink fill on `aria-checked`. Close: fix the prototype.
- **S1 field-error mock:** the prototype's `#s1-field-error` shows "Use at least 12 characters." for "correct horse", which is 13 characters. Close: fix the mock value.
- **S2 save errors:** the prototype has no error state for onboarding saves; a failed save stays on the step silently. Close: design supplies a state.
- **S3 toast shape:** the prototype's toast is a pill (`border-radius: 999px`); built square, because CLAUDE.md requires 0 radius and outranks the prototype. Size, position, colours and the 3 s timing match. Close: fix the prototype, or change the rule.
- **S4 unverified:** the prototype shows the unverified answer's title and body under "Couldn't verify this · not saved", with a "Save it anyway" button. Built per CLAUDE.md product rule 2, which outranks it: the breadcrumb, that line and "No source backed this answer, so nothing was saved.", with no answer text and no button; the contract's unverified result can't carry a body. Close: fix the prototype.
- **S4 further reading rows:** the prototype points them at S8 but draws ↗. Built as external links to the item's url (new tab, `rel="noopener noreferrer"`); opening one saves nothing to S8. Close: product decides whether opening (or a separate action) saves to S8. Where: `features/crypt/organisms/CryptAnswer.tsx`.
- **S4 limit:** read "the ask box is disabled" as the prototype draws it: the submit arrow is disabled and Enter does nothing, but the field stays enabled (focus stays, and S5 lookups will need it). Close: confirm, or disable the field once S5 can switch modes. Where: `features/crypt/organisms/AskBox.tsx`.
- **S4 model error:** the notice shows the API's safe message (the fake uses the prototype's "your Anthropic key was refused") and always offers "Check key in settings", even for errors that aren't about the key. Close: decide at integration whether the link depends on the error. Where: `CryptAnswer.tsx`.
- **S4 several sources:** the prototype shows one source in the meta line; more are joined with "; ". Close: design confirms. Where: `CryptAnswer.tsx`.
- **S4 rename while answering:** the prototype has no state for it; the rename field shows at the docked title size. Close: design supplies a state. Where: `features/crypt/organisms/CryptHeader.tsx`.
- **S13 skeleton:** the prototype draws it on the base 6-column grid with a wordmark-only bar and no footer, so once the list loads the bar grows 12px and its search, graph and + controls appear. Built as drawn (the same cells in the 12-column grid). Close: design confirms, or gives the skeleton the loaded bar and footer. Where: `features/home/organisms/Mosaic.tsx` (`MosaicSkeleton`), `features/home/pages/HomePage.tsx`.
- **S13 load error:** the prototype has no state for a crypt list that fails to load; Home shows "Could not load your crypts." in place of the mosaic, and the footer without totals. Close: design supplies a state. Where: `features/home/pages/HomePage.tsx`.
- **S13 cream tile focus:** the prototype draws the cream tile's ink edge as an inset `outline`, which also replaces its focus ring. Built as an inset `::after` border, so the ring still shows. Close: fix the prototype. Where: `features/home/molecules/CryptTile.tsx`.
- **S13 solid + hover:** the prototype darkens to `#33312B`; built as `bg-ink/90`, as the solid `Button` does, to avoid a raw hex. Close: add a token if the exact shade matters. Where: `features/home/organisms/HomeBar.tsx`.
- **S5 input ring:** in dictionary mode the prototype's `.is-dict :focus-visible` rule outranks the input's `outline: none`, so it draws a second accent ring around the input inside the box. Built with only the box's ring, as in ask mode. Close: fix the prototype.
- **S5 "Try the ask box?":** the prototype's link goes to plain S3 and drops the typed word; built as the PRD says: ask mode, the word kept in the box, focused. Close: fix the prototype.
- **S5 repeat lookup:** the prototype has no copy for a word already saved; a repeat shows the same card, and the count doesn't rise. Close: product decides the copy. Where: `features/crypt/organisms/DictionaryCard.tsx`.
- **S5 lookup error:** the prototype has no state for a failed lookup; the card goes and the typed word stays. Close: design supplies a state. Where: `features/crypt/organisms/useCryptAnswer.ts` (`lookupReducer`).
- **S5 at the ask limit:** dictionary mode puts the S4 limit layout away; switching back shows the idle layout with the limited ask box and its notice (left-aligned, as the prototype's CSS has it in the idle column), a combination the prototype doesn't draw. Close: design confirms. Where: `features/crypt/organisms/AskBox.tsx`.
- **Alt+D:** the prototype (and the S5 brief) toggle dictionary mode with Alt+D as well as ⌘D; the PRD's shortcut table lists only ⌘D. Close: add Alt+D to the PRD table, or drop it. Where: `features/crypt/organisms/useCryptAnswer.ts` (`dictionaryShortcuts`).
- **Esc in the ask box:** the prototype blurs the focused field on Esc; the app does nothing (S3 to S5), since the PRD gives Esc only to menus and focus views. Close: decide.
- **S3 mutation errors:** the prototype has no error state for rename, mark as done or delete; a failed rename just closes, the others do nothing. Close: design supplies a state.

## Rendered but inert until their own task

These show exactly as in the prototype and do nothing yet (no handler, no stub).

- **Sidebar:** the ⌘K button and the "Search notes ⌘O" field. Close: the ⌘K and ⌘O overlays task.
- **Ask box:** the pen (S7 jot), and "go Pro" in the S4 limit message (the upgrade sheet). Close: the S7 and upgrade sheet tasks; ⌘J comes with S7. Where: `features/crypt/organisms/AskBox.tsx`.
- **Crypt menu:** Add to a goal, Intrigue (Pro) and Export. Close: the goals, Intrigue and export tasks. Where: `features/crypt/organisms/CryptMenu.tsx`.
- **Home:** the "Search crypts ⌘O" field. Close: the ⌘O find task. Where: `features/home/organisms/HomeBar.tsx`.
- **Account menu:** Shortcuts and Upgrade to Pro. Close: the shortcuts sheet and upgrade sheet tasks. Where: `shared/organisms/AccountMenu.tsx`.
- **Links to unbuilt routes** (404 for now): `/crypts/[cryptId]/graph`, `/reading`, `/vocabulary`, `/notes/[noteId]`, and `/graph` (Home), `/goals`, `/vocabulary`, `/settings`. Close: each screen's task.

## Code debt

- **Duplicate radio-group keyboard logic:** `features/auth` (`onModeKeyDown` in `useAuthForm.ts`) and `features/onboarding/organisms/radioGroup.ts`. Close: move `radioGroup.ts` to `shared/` and use it in auth.
- **Single-feature code in `shared/`:** `FormField` and `Label` (auth only). Close: move them into `features/auth`, or leave them once a second feature uses them.
- **Duplicated copy:** "Could not load your account." appears in `features/home/pages/HomePage.tsx`, `features/onboarding/pages/OnboardingPage.tsx` and `shared/templates/AppShell.tsx`. Close: one shared signed-in gate component.
- **Duplicate square-button styles:** the bordered icon square is restyled by hand in `features/auth/organisms/AuthForm.tsx`, `features/crypt/molecules/CryptTools.tsx`, `features/onboarding/organisms/AiStep.tsx` and `features/home/organisms/HomeBar.tsx` (48px and 36px, outline and solid). Close: one shared square atom with size and solid variants.
- **Prettier doesn't match the code:** `pnpm format` would rewrite 44 of 77 files in `apps/web/src` (the code is written wider than Prettier's default print width), so it isn't run. Close: add a Prettier config matching the code (or reformat once), and check it in CI.
- **Stale README intro:** `README.md`'s first paragraph still says the repo ships only auth, `/v1/me` and a sign-in page. Close: rewrite it to what exists.
- **Stale path:** `CLAUDE.md` and `docs/INTEGRATION.md` name `apps/web/src/lib/api.ts`; the client is `apps/web/src/shared/api.ts`. Close: fix both references.
- **Combobox reopen:** after Esc then ArrowDown, the previously active option stays active instead of the first. Close: decide the behaviour and reset in `shared/organisms/useBookPicker.ts` if needed.
- **Test with an empty key:** S2's Test button is enabled with an empty key (as in the prototype) and reports "refused". Close: decide whether to disable it or focus the field.
- **Skip link and Back:** following "Skip to the ask box" adds a `#ask` history entry outside Next's router; Back to that entry from another page left the old page on screen (seen once, Next 16 dev). Close: check in a production build; if it recurs, focus the field from the link's click handler without changing the URL. Where: `features/crypt/pages/CryptPage.tsx`.
- **Answer body is plain text:** the AI note body is markdown, but S4 shows it as plain text because no markdown renderer is approved. The fixture has no markdown. Close: approve a renderer (S6 needs one too) and use it in `features/crypt/organisms/CryptAnswer.tsx`.
- **No hook render tests:** onboarding, auth, the S4 answer flow and S5 dictionary mode are tested through pure functions and the fake mutations (the S5 mode switch's focus move and its guard against a lookup that lands after the switch are not) (`useCryptAnswer`'s timers, focus handling and its guard against a slower, older answer are not); rendering hooks would need `@testing-library/react` (not approved). Close: approve the package if render-level tests are wanted.

## Unverified

- **Enter submits S1:** the browser tool's synthetic Enter can't trigger implicit form submission, so it was checked by click and native form semantics only.
- **Pressed and reduced-motion states (S1, S2, S3, S4, S5, S13):** checked in the stylesheet, not seen in a browser. S5's border, shadow and Aa colour changes lose their transition through the global rule; the prototype gives the Aa tile no pressed state.
- **S5 with a screen reader:** the "Dictionary mode on" live region and the result card's status region were checked in the DOM, not heard. S13's tile lift and square hovers lose their transition under reduced motion through the global rule; the prototype gives tiles and squares no pressed state, so none is built. S4's caret stops through the global reduced-motion rule; its word-by-word reveal still runs, as the real stream will.
- **S4 with a screen reader:** the answer is an `aria-live="polite"` region, `aria-busy` while it streams so it is read once; not tried with a screen reader.
- **S3 full Tab order:** the skip link, shortcuts, menus and dialogs were checked by keyboard; Tab through the whole sidebar and page was not stepped. The order follows the DOM.
- **S2 Tab order with an own key:** not stepped through in a browser, because a password-manager extension blocks automation on the key field; the order follows the DOM.
