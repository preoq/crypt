# Crypt v1 · Interaction spec

**Live prototype:** [https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon) · Specs: [design-spec.md](design-spec.md) · [design-system.md](design-system.md) · [components.md](components.md) · [interactions.md](interactions.md) · [graph-spec.md](graph-spec.md) · [accessibility.md](accessibility.md) · [copy.md](copy.md) · [frontend-plan.md](frontend-plan.md)

Try it: in the prototype, type a question in [the ask box](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle) and press Enter to see thinking → streaming → done; press ⌘D or Alt+D for dictionary mode; ⌘K, ⌘O, ⌘J, `/`, `N`, `?` and Esc all work.

**Prototype links vs app URLs.** Prototype deep links use `#<screen>-<state>[-ov-<overlay>][-c-<crypt>]` (e.g. `#s3-idle-ov-menu`). They exist only for review. The production app uses the real URLs listed under *Navigation map* below.

## Navigation map

```
Sign in ─▶ Onboarding a → b → c → d ─▶ Crypt page (new crypt)
                                           │
Home (mosaic) ◀──────── wordmark / account menu ────────┐
  │  tile click                                          │
  ▼                                                      │
CRYPT PAGE  (the hub; one per book)  ◀── sidebar rows ───┤
  ├─ graph square ─────────▶ Crypt graph (focus view) ── Esc / ‹ ─▶ back
  ├─ globe square ─────────▶ Further reading
  ├─ pen / ⌘J ─────────────▶ Jot a note ── DONE ─▶ back
  ├─ answer "open" / Recent / LINKED ─▶ Note page (focus view)
  ├─ ⋯ Vocabulary ─────────▶ Vocabulary ── FLASHCARDS ─▶ Flashcards (focus view)
  └─ ⋯ menu: Rename · Mark done · Add to goal · Intrigue · Export · Settings · Delete

Account menu (sidebar foot / home foot): Home · Goals · All vocabulary · Settings · Shortcuts · Upgrade · Log out
Home: all-crypts graph square ─▶ All-crypts graph ── click crypt ─▶ Crypt page
All vocabulary ── FLASHCARDS ─▶ Flashcards (all words)
```

URLs (suggested, so every state is linkable): `/` Home · `/c/:cryptId` crypt page (`?q=` open answer, `?mode=dict`) · `/c/:cryptId/notes/:noteId` · `/c/:cryptId/jot` · `/c/:cryptId/reading` · `/c/:cryptId/graph` · `/c/:cryptId/vocabulary` · `/c/:cryptId/flashcards` · `/vocabulary` · `/vocabulary/flashcards` · `/graph` · `/goals` · `/settings` · `/signin` · `/welcome/:step`.

Focus views (note, both graphs, flashcards) have no sidebar; Esc and ‹ return to where the user came from (history back, falling back to the crypt page).

## Transitions

| Moment | Motion |
|---|---|
| Idle → answering | Title block shrinks and moves to the top (200ms ease, transform + font-size via a FLIP), ask box slides to the dock (200ms). Breadcrumb fades in (150ms). |
| Thinking → streaming | Caret stays; title appears in one go, body streams word by word (~45ms per word, batch per animation frame). No bounce, no per-token fade. |
| Streaming → done | Meta line, dashed rule and Further reading fade in (150ms). Sidebar count increments without animation. |
| Ask ↔ dictionary | Border, shadow, Aa tile colour cross-fade 150ms. Placeholder swaps instantly. |
| Popovers, menus | Fade + 4px slide from the anchor side, 150ms. Close: fade 100ms. |
| Panels (⌘K, ⌘O, dialogs) | Scrim fades 150ms; panel fades + 8px rise 200ms. |
| Focus views | Cross-fade 150ms; no slide. |
| Flashcard flip | scaleX 1 → 0 (100ms), swap content, 0 → 1 (100ms). |
| Graph recenter | Camera eases to the home view over 400ms (ease-out cubic). |
| Toast | Fades up 8px in 150ms, out after 3s. |
| Reduced motion | All of the above become instant; caret solid; graphs never auto-rotate. |

## Streaming behaviour

1. Submit → URL gets `?q=`; the question appears as the breadcrumb (lower-cased as typed); the answer region has `aria-live="polite"` and `aria-busy="true"`.
2. Thinking: blinking caret only. After 8s show a quiet line "Still thinking…"; after 30s replace with the model-error state.
3. Streaming: title first (the server sends it as the first chunk), then body tokens. Screen readers get the finished answer once (`aria-busy` flips to false), not every token.
4. Done: the note is saved only when a source came back. No source → unverified state, not saved, "Save it anyway" saves it with a "No source" marker.
5. The user can type a new question while streaming; submitting cancels the current stream (the partial answer is not saved).
6. Ask limit: checked before sending; the box stays usable in dictionary mode.

## Focus order

- **Crypt page:** skip link → sidebar (⌘, +, fold, Search notes, crypt rows, account) → main: ⋯ → graph → globe → Aa → ask input → submit → pen → Recent links. On load, focus goes to the ask input (not on Home, not after Back from a focus view, where focus returns to the control that opened it).
- **Answer view:** breadcrumb is not focusable; answer title is a heading (h2); "open" link → reading links → docked Aa → input → submit → pen.
- **Popovers/menus:** focus moves to the first item; ↑↓ wrap; Tab closes and moves on; Esc closes and returns focus to the trigger.
- **Dialogs:** focus trapped; initial focus on the safe action (CANCEL) for destructive dialogs, on the input for ⌘K/⌘O/new crypt.
- **Focus views:** back chevron first, then title-bar actions, then content.
- **Graph:** canvas is one tab stop with arrow keys to move between nodes (in order of the list fallback), Enter to pin, Esc to unpin; SHOW AS LIST is the main keyboard path.
- **Flashcards:** the card is a button (Space/Enter flips); then STILL LEARNING (1), KNEW IT (2).

## Keyboard map

| Keys | Action | Notes |
|---|---|---|
| ⌘K / Ctrl+K | Command menu | everywhere signed in |
| ⌘O / Ctrl+O | Find: crypts on Home, notes inside a crypt | overrides the browser's Open File |
| / | Focus the ask box | only when no field is focused |
| ⌘D / Ctrl+D, fallback Alt+D | Toggle dictionary mode | ⌘D bookmarks in browsers; we `preventDefault` while the app has focus, and always accept Alt+D. Show both in ⌘K and the sheet. |
| ⌘J / Ctrl+J | Jot a note in the current crypt | |
| N | New crypt dialog | only when no field is focused (⌘N is reserved by browsers) |
| Esc | Close the top overlay; else leave the focus view; else blur the field | |
| ? | Shortcuts sheet | no field focused |
| Space · 1 · 2 | Flashcards: flip · still learning · knew it | 1/2 only on the back |
| ↑ ↓ ↵ | Move and choose in menus, ⌘K, ⌘O, pickers, `[[` autocomplete | |
| Enter · Esc | Save · cancel rename | |
