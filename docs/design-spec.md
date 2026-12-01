# Crypt v1 · Design spec

**Live prototype:** [https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon) — every state below has a deep link (the prototype's grey Review bar also jumps to any state). **Renders:** `mockups/*.png` at 1440×900. **Visual source of truth:** *Crypt — App Mockups* (PDF); this spec extends it.

Related: [design-system.md](design-system.md) (tokens, type, colour, rules) · [components.md](components.md) (anatomy and states) · [interactions.md](interactions.md) (navigation, motion, keyboard, streaming) · [graph-spec.md](graph-spec.md) · [accessibility.md](accessibility.md) · [copy.md](copy.md) (every UI string) · [frontend-plan.md](frontend-plan.md) (how to build it) · [../components/inventory.ts](../components/inventory.ts) (props).

## 1. Product

Crypt is the one tab you need while you read. Every book gets its own crypt. You ask a question in one central ask box; Crypt answers in 2–4 sentences, grounded and cited, in the context of that book, and saves the answer as a note. Dictionary mode gives plain definitions with no AI and builds a vocabulary deck. Over time Crypt links ideas across books and shows them as 3D graphs. Private notes are never read by AI. No feeds, no opinions, no nagging badges.

**v1 scope:** books only · desktop web ≥1280px · no mobile layouts · no reading-position or progress tracker · no chapter summaries · no spoiler guard (answers are always truthful).

## 2. Rules every screen follows

1. The ask box is the page: on a crypt page only the title and the ask box are strong.
2. Ink, not colour: structure from 1.5px outlines, rules and type weight; colour only on covers and the one accent.
3. Rust (`accent`) means mode or consequence only (dictionary mode, submit arrow, other-crypt nodes, link lines, errors, destructive actions).
4. Paper metaphors: Recent = footnotes, My note = margin note, vocabulary = index cards, covers = book spines.
5. No feed, badge or count that nags. Counts are facts.

Details and tokens: [design-system.md](design-system.md).

## 3. Shells

| Shell | Used by | Layout |
|---|---|---|
| App shell | S3–S5, S7, S8, S10, S11, S15, S16 | 272px sidebar (wordmark, ⌘, +, fold · Search notes ⌘O · crypt rows with counts, active row inverted · dashed rule · account row) + main area; 640px reading column |
| Focus view | S6, S9, S12, S14 | no sidebar; 76px top bar: back chevron, serif title, caps label, right actions, 1.5px rule |
| Pre-app | S1, S2, error page | no sidebar; wordmark top-left; onboarding adds a 4-segment progress bar top-right |
| Home | S13 | no sidebar; own top bar and footer |

Below 1280px the sidebar auto-folds ([folded state](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-folded)).

## 4. Screens and states

Each screen names its **one question**: the thing its largest block answers. Format of state links: state name → prototype deep link, then the PNG render.

### S1 · Sign in / Sign up  — *"How do I get in?"*
Pre-app, no sidebar. Centred 400 column, 120px from top: display "Crypt", then surface card (1.5px ink, hard shadow, 24 padding): LOG IN / SIGN UP segmented (active = ink), Google + X icon squares (48, centred, gap 12), dashed "OR" divider, Email, Password (48 each, gap 12), solid block button CREATE ACCOUNT / LOG IN. Under the card: "Have an account? Log in" (or "New here? Sign up").

States: sign up → [s1-signup](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s1-signup) ([png](../mockups/s1-signup.png)) · log in → [s1-login](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s1-login) ([png](../mockups/s1-login.png)) · field error, accent text under each field → [s1-field-error](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s1-field-error) ([png](../mockups/s1-field-error.png)) · loading, caret in the button → [s1-loading](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s1-loading) ([png](../mockups/s1-loading.png)) · OAuth failure, accent line under the OAuth row "Google sign-in didn't finish. Try again, or use email." → [s1-oauth-failed](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s1-oauth-failed) ([png](../mockups/s1-oauth-failed.png)).

### S2 · Onboarding (4 steps) — *"What does Crypt need from me?"*
Pre-app shell: wordmark top-left, 4-segment progress top-right. One question per screen, 560 column (left-aligned content; column starts at x≈440 at 1440), display title, 150 top padding. Nav row: ← BACK (ghost) left, SKIP (ghost) and CONTINUE (solid) right.

- **a. Your name** — UnderlineInput "Your name", CONTINUE disabled until text → [s2a-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2a-empty) ([png](../mockups/s2a-empty.png)), [s2a-filled](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2a-filled) ([png](../mockups/s2a-filled.png)). No back, no skip.
- **b. Your AI** — ChoiceRow "Crypt Cloud · DEFAULT" (checked) / "My own key". Cloud shows caption "Free includes a monthly number of asks. Dictionary lookups are unlimited." Choosing the key reveals (1.5px ink left rule, 16 indent) ProviderPicker, KeyField, caption "Encrypted · no local models". CONTINUE disabled until the key tests valid; SKIP keeps Cloud. States: cloud → [s2b-cloud](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2b-cloud) ([png](../mockups/s2b-cloud.png)) · key empty → [s2b-key](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2b-key) ([png](../mockups/s2b-key.png)) · testing → [s2b-testing](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2b-testing) ([png](../mockups/s2b-testing.png)) · valid → [s2b-valid](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2b-valid) ([png](../mockups/s2b-valid.png)) · invalid → [s2b-invalid](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2b-invalid) ([png](../mockups/s2b-invalid.png)).
- **c. Instructions** — TextArea "Anything Crypt should keep in mind" + suggestion chips **"+ Explain simply", "+ Don't add extra plot", "+ Two lines max"**. *Fix applied: the mockup's "+ No spoilers" chip is now "+ Don't add extra plot" (v1 has no spoiler guard; answers are always truthful).* Tapping a chip appends its sentence and turns the chip solid with ✓ → [s2c-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2c-empty) ([png](../mockups/s2c-empty.png)), [s2c-chips-added](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2c-chips-added) ([png](../mockups/s2c-chips-added.png)).
- **d. Your first crypt** — BookPicker with hard shadow; **books only** (the mockup's FILM/TV rows are gone). CREATE CRYPT disabled until a pick. States: empty → [s2d-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-empty) ([png](../mockups/s2d-empty.png)) · searching → [s2d-searching](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-searching) ([png](../mockups/s2d-searching.png)) · results → [s2d-results](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-results) ([png](../mockups/s2d-results.png)) · no matches, still offering "+ Use 'text' as the title" → [s2d-no-matches](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-no-matches) ([png](../mockups/s2d-no-matches.png)) · selected → [s2d-selected](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-selected) ([png](../mockups/s2d-selected.png)). Create → S3 new-crypt.

### S3 · Crypt page, idle — *"What do I want to know?"*
App shell. Column 640, centred, title block 170px from top: display-xl title (72), caps "AUTHOR · N NOTES" 12px below, two 48 icon squares (graph, globe; gap 12) 24px below, AskBox row 48px below (ask 560 + pen 64, gap 16), Recent 24px below. ⋯ top-right (24 from top, 32 from right). Redline: [redline-s3-crypt-idle.png](../mockups/redline-s3-crypt-idle.png).

States: idle → [s3-idle](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle) ([png](../mockups/s3-idle.png)) · brand-new crypt: Recent replaced by one quiet line "Ask about anything you meet in the book. Answers are saved here as notes." and "0 notes" → [s3-new-crypt](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-new-crypt) ([png](../mockups/s3-new-crypt.png)) · sidebar folded → [s3-folded](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-folded) ([png](../mockups/s3-folded.png)) · rename inline → [s3-rename](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-rename) ([png](../mockups/s3-rename.png)) · loading skeleton → [s3-skeleton](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-skeleton) ([png](../mockups/s3-skeleton.png)) · offline → [x-offline](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#x-offline) ([png](../mockups/x-offline.png)).

### S4 · Crypt page, answering / answered — *"What's the answer?"*
The title block shrinks to the top (title-l 36, 48 from top, centred, with meta and the two squares). Answer in the column 48 below: breadcrumb "↳ question" (13px quiet), title-l answer title (12 below), body (16 below, 15/1.7), meta line (16 below, 12px quiet: "Genesis 4:1–16 · saved as a note · open"), dashed rule (24), FURTHER READING · OPTIONAL with ≤2 compact ReadingRows. The AskBox docks to the bottom of the column (24 above viewport bottom, paper fade behind). Redline: [redline-s4-crypt-answer.png](../mockups/redline-s4-crypt-answer.png).

States: thinking, breadcrumb + blinking caret → [s4-thinking](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-thinking) ([png](../mockups/s4-thinking.png)) · streaming, words appear with the caret at the end → [s4-streaming](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-streaming) ([png](../mockups/s4-streaming.png)) · done, note count +1 in meta and sidebar → [s4-done](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-done) ([png](../mockups/s4-done.png)) · unverified: body shown, meta "Couldn't verify this · not saved", no reading, "Save it anyway" text link → [s4-unverified](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-unverified) ([png](../mockups/s4-unverified.png)) · model/key error: accent-outlined notice, TRY AGAIN, "Check key in settings" → [s4-model-error](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-model-error) ([png](../mockups/s4-model-error.png)) · ask limit: breadcrumb only; under the docked box in quiet text "You've used this month's asks. Add your own key or go Pro. Dictionary lookups still work." Submit disabled, Aa still works → [s4-limit](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-limit) ([png](../mockups/s4-limit.png)).

### S5 · Crypt page, dictionary mode — *"What does this word mean?"*
Same layout as S3. Aa tile fills accent with paper glyph; box border + shadow turn accent; "DICTIONARY" caps tag in accent before the arrow (text signal, not just colour); placeholder "Look up a word…"; screen readers hear "Dictionary mode on". Result sits in a dashed card 16 below the box, Recent moves below it. Redline: [redline-s5-dictionary.png](../mockups/redline-s5-dictionary.png).

States: empty → [s5-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s5-empty) ([png](../mockups/s5-empty.png)) · typing → [s5-typing](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s5-typing) ([png](../mockups/s5-typing.png)) · result: "querulous · adjective · KWER-uh-lus · Complaining in a whining, peevish way. · Added to vocabulary · 11 words" → [s5-result](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s5-result) ([png](../mockups/s5-result.png)) · not found: "No entry for 'xyz'. Try the ask box?"; the link switches to ask mode and keeps the text → [s5-not-found](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s5-not-found) ([png](../mockups/s5-not-found.png)).

### S6 · Note page (AI note) — *"What did I learn about this?"*
Focus view: back, "East of Eden", NOTE 03, EDIT. Column 560, 64 from the rule: title-xl, caps type (WORD / PERSON / PLACE / IDEA), body, MarginNote "My note: …" with lock glyph, LINKED list (underlined titles, grey context, link-icon "why" button on cross-crypt links), SOURCE. Redline: [redline-s6-note.png](../mockups/redline-s6-note.png).

States: view → [s6-view](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-view) ([png](../mockups/s6-view.png)) · lock tooltip "Private · never read by AI" → [s6-lock-tooltip](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-lock-tooltip) ([png](../mockups/s6-lock-tooltip.png)) · edit: top bar CANCEL + DONE, markdown toolbar (B, I, [[ ]], quote), editor shows the markdown source; margin note stays out of the editor → [s6-edit](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-edit) ([png](../mockups/s6-edit.png)) · adding an annotation: ink-bordered margin note with caret, caption "Private · never read by AI · saved as you type" → [s6-annotate](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-annotate) ([png](../mockups/s6-annotate.png)) · link "why" popover → [s6-why](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-why) ([png](../mockups/s6-why.png)).

### S7 · Jot a note (private) — *"What do I think?"*
App shell. 720 column: "‹ EAST OF EDEN" back link, DONE (solid, sm) top-right; serif display title input "Untitled thought" (ink-quiet placeholder) over a 1.5px rule; body textarea "A thought, a quote, a question. Markdown works."; footer "Saved to East of Eden as you type · link other notes with [[ ]] · lock private".

States: empty → [s7-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s7-empty) ([png](../mockups/s7-empty.png)) · typing → [s7-typing](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s7-typing) ([png](../mockups/s7-typing.png)) · `[[` autocomplete: popover list of note titles across crypts, crypt name in caps right, private ones with a lock → [s7-autocomplete](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s7-autocomplete) ([png](../mockups/s7-autocomplete.png)) · saved "Saved to East of Eden · just now · private, never read by AI" → [s7-saved](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s7-saved) ([png](../mockups/s7-saved.png)).

### S8 · Further reading — *"What could I read next?"*
"‹ CRYPT NAME", display "Further reading", "4 saved" right, 1.5px rule; rows: lg swatch with initials, title-s title ↗, caps "AUTHOR · YEAR", one line; dashed rules → [s8-list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s8-list) ([png](../mockups/s8-list.png)). Empty: dashed box "Nothing saved yet. Answers sometimes suggest one or two things to read; they land here when you open them." → [s8-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s8-empty) ([png](../mockups/s8-empty.png)).

### S9 · Crypt graph (3D) — *"How do my notes connect?"*
Focus view: back, "East of Eden", GRAPH, SHOW AS LIST + RECENTER. Full-bleed canvas. Legend bottom-left (● NOTE ● THEME ● OTHER CRYPT ○ PRIVATE), hint bottom-right in one footer row so they can never overlap. Visual spec: [graph-spec.md](graph-spec.md).

States: default → [s9-default](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-default) ([png](../mockups/s9-default.png)) · hover peek card (surface, 1.5px ink, label + title + first line) → [s9-peek](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-peek) ([png](../mockups/s9-peek.png)) · pinned card with hard shadow and "open →" → [s9-pinned](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-pinned) ([png](../mockups/s9-pinned.png)) · sparse (< 3 notes): the few nodes + centred "Two notes so far. Ask a few more questions and the map fills in." → [s9-sparse](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-sparse) ([png](../mockups/s9-sparse.png)) · list fallback grouped Notes / Themes / In other crypts / Private notes → [s9-list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s9-list) ([png](../mockups/s9-list.png)).

**Fix applied: overlapping labels** ("The Trask brothers" / "Journal of a Novel" in the mockup). Labels are placed by priority with four candidate spots and collision tests; a label that can't fit is hidden until hover; themes hide below zoom 0.9; far nodes wait for hover; every label has a 4px paper halo so lines never cut through text. See [graph-spec.md › Labels](graph-spec.md#labels).

### S10 · Vocabulary (per crypt) — *"Which words did I look up here?"*
"‹ CRYPT NAME", display "Vocabulary", "10 words" under it, FLASHCARDS solid (cards icon) right. VocabRows with dashed rules; footer link "All vocabulary across crypts →" → [s10-list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s10-list) ([png](../mockups/s10-list.png)). Empty: dashed box pointing at the Aa toggle; FLASHCARDS disabled → [s10-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s10-empty) ([png](../mockups/s10-empty.png)).

### S11 · All vocabulary — *"Which words have I collected?"*
"‹ HOME", display "All vocabulary", "22 words", FLASHCARDS. Filter chips with counts ("All 22", "East of Eden 10", "Dune 6", …; active inverted). Rows as S10 plus the crypt name in caps right-aligned → [s11-all](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s11-all) ([png](../mockups/s11-all.png)), [s11-filtered](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s11-filtered) ([png](../mockups/s11-filtered.png)).

### S12 · Flashcards (new) — *"Do I know this word?"*
Focus view: label "FLASHCARDS · 3 / 10". One 560×340 card centred 110 below the rule. Front: counter, word display-xl, "SPACE OR CLICK TO FLIP" → [s12-front](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s12-front) ([png](../mockups/s12-front.png)). Flip: scaleX to 0 and back over 200ms, content swaps at the midpoint → [s12-flipping](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s12-flipping) ([png](../mockups/s12-flipping.png)). Back: pos · pronunciation top-left, crypt top-right, word title-l, definition 17px → [s12-back](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s12-back) ([png](../mockups/s12-back.png)). Below the card (only on the back): STILL LEARNING (outline, key 1) and KNEW IT (solid, key 2). End: "7 knew · 3 still learning", missed words listed in quiet text, REDO MISSES + DONE → [s12-end](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s12-end) ([png](../mockups/s12-end.png)).

### S13 · Home — *"Which book am I in?"*
No sidebar. Bar: wordmark left; "Search crypts ⌘O", all-crypts graph square, + (solid) right; 1px rule. Mosaic below, footer with account menu left and "8 CRYPTS · 69 NOTES" right. Redline: [redline-s13-home-mosaic.png](../mockups/redline-s13-home-mosaic.png).

**Tile rule.** 12-column grid, 8px gaps, row height 150, `grid-auto-flow: dense`, crypts in most-recently-opened order.

| Notes in crypt | Tile | Span | Title style |
|---|---|---|---|
| 12 or more | large | 6 cols × 2 rows | serif 44 |
| 9–11 | medium | 3 × 2 | title-m 28 |
| 0–8 | small | 3 × 1 | title-m 28 |

Tile padding 12; BOOK caps label top-left; DONE caps top-right when marked done; title at the foot; foot row 11px "Author · Year" left, "N notes" right. Hover lifts 2px with a 4px ink shadow. Cream tiles get a 1.5px ink outline; orange and ochre use ink text.

States: mosaic → [s13-mosaic](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic) ([png](../mockups/s13-mosaic.png)) · empty, one dashed tile "+ Add the book you're reading" → [s13-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-empty) ([png](../mockups/s13-empty.png)) · kind-filter chip row, **dormant variant, hidden in v1** behind a flag (ALL · BOOKS · FILMS · TV · DOCUMENTARIES · PAPERS · ALBUMS) → [s13-filters-dormant](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-filters-dormant) ([png](../mockups/s13-filters-dormant.png)) · skeleton → [s13-skeleton](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-skeleton) ([png](../mockups/s13-skeleton.png)) · account menu open → [ov-account-home](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic-ov-account) ([png](../mockups/ov-account-home.png)) · find crypts → [ov-find-home](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic-ov-find-home) ([png](../mockups/ov-find-home.png)) · new crypt → [ov-new-crypt](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic-ov-new-crypt) ([png](../mockups/ov-new-crypt.png)).

### S14 · All-crypts graph — *"Which books share ideas?"*
Focus view: "All crypts", LINKS FOUND AUTOMATICALLY, SHOW AS LIST + RECENTER. Crypt nodes sized by note count with a soft rust halo; each crypt's notes orbit it as small dots; dashed rust lines at 40% opacity. Legend ● CRYPT • NOTE - - SIMILAR IDEA; hint "DRAG TO ROTATE · SCROLL TO ZOOM · CLICK A CRYPT TO OPEN IT · CLICK A LINE TO SEE WHAT LINKS THEM".

Clicking a line opens a 400px right sidebar (surface, 1.5px left border): SHARED IDEA, title-m idea, crypt names, then one dashed box per note pair: "Note A ↔ Note B" (links), one-line reason, DISMISS LINK. The selected line draws at 95% opacity, 2.5px. States: default → [s14-default](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-default) ([png](../mockups/s14-default.png)) · one link → [s14-link](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-link) ([png](../mockups/s14-link.png)) · several links on one line, listed → [s14-links](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-links) ([png](../mockups/s14-links.png)) · list fallback → [s14-list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s14-list) ([png](../mockups/s14-list.png)).

### S15 · Goals + streak — *"Am I on track?"*
Display "Goals", "5 goals" right; one quiet mono line under the title "12-day streak · best 30" (no flame, no colour). Per goal: title-m name, "x / n" right, 3px bar, grey sub line (description · "by 31 Dec 2026" · "8 to go"). "+ New goal" ghost row opens the inline GoalForm.

States: list including a completed goal (✓ COMPLETE, full bar) and an overdue goal ("Past the date · 1 to go", quiet, no red) → [s15-list](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s15-list) ([png](../mockups/s15-list.png)) · empty → [s15-empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s15-empty) ([png](../mockups/s15-empty.png)) · new goal form → [s15-new-goal](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s15-new-goal) ([png](../mockups/s15-new-goal.png)).

### S16 · Settings — *"How is Crypt set up?"*
Display "Settings", "Saves automatically" right. Sections separated by dashed rules: PROFILE (name, email read-only), AI PROVIDER (Crypt Cloud / My own key; key reveals ProviderPicker + KeyField; cloud shows "12 of this month's asks left · resets 1 Jan"), CUSTOM INSTRUCTIONS (sample **"Explain simply. Don't add extra plot."** — *fix applied: the mockup said "No spoilers"*), LOOKUPS ("Start searches in dictionary mode" toggle + caption), INTRIGUE (new: dial, Pro-locked for free users with lock + PRO tag; click opens the upgrade sheet), DELETE ACCOUNT (accent caps head, consequence line, danger outline button → confirm dialog with type-to-confirm).

States: default → [s16-default](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-default) ([png](../mockups/s16-default.png)) · own key valid → [s16-own-key](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-own-key) ([png](../mockups/s16-own-key.png)) · own key invalid → [s16-key-invalid](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-key-invalid) ([png](../mockups/s16-key-invalid.png)) · Pro user (dial live) → [s16-pro](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-pro) ([png](../mockups/s16-pro.png)) · delete confirm → [ov-confirm-account](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-default-ov-confirm-account) ([png](../mockups/ov-confirm-account.png)).

## 5. Overlays (rendered on their natural base screen)

| Overlay | Render |
|---|---|
| Crypt menu ⋯ | [ov-menu](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-menu) ([png](../mockups/ov-menu.png)) |
| Command menu ⌘K | [ov-cmdk](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-cmdk) ([png](../mockups/ov-cmdk.png)) |
| Find ⌘O in a crypt (private notes with lock) | [ov-find-crypt](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-find-crypt) ([png](../mockups/ov-find-crypt.png)) |
| Find ⌘O on Home | [ov-find-home](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic-ov-find-home) ([png](../mockups/ov-find-home.png)) |
| Account menu (sidebar / home) | [ov-account](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-account) ([png](../mockups/ov-account.png)), [ov-account-home](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic-ov-account) ([png](../mockups/ov-account-home.png)) |
| Intrigue, free (locked) | [ov-intrigue-locked](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-intrigue-locked) ([png](../mockups/ov-intrigue-locked.png)) |
| Intrigue plain · warm · storyteller (Pro) | [ov-intrigue-plain](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-intrigue-plain) ([png](../mockups/ov-intrigue-plain.png)), [ov-intrigue-warm](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-intrigue-warm) ([png](../mockups/ov-intrigue-warm.png)), [ov-intrigue-storyteller](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-intrigue-storyteller) ([png](../mockups/ov-intrigue-storyteller.png)) |
| Upgrade sheet | [ov-upgrade](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-upgrade) ([png](../mockups/ov-upgrade.png)) |
| New crypt dialog | [ov-new-crypt](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic-ov-new-crypt) ([png](../mockups/ov-new-crypt.png)) |
| Add to a goal | [ov-goal-picker](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-goal-picker) ([png](../mockups/ov-goal-picker.png)) |
| Confirm: delete crypt / delete account | [ov-confirm-delete](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-confirm-delete) ([png](../mockups/ov-confirm-delete.png)), [ov-confirm-account](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-default-ov-confirm-account) ([png](../mockups/ov-confirm-account.png)) |
| Toast | [ov-toast](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-toast) ([png](../mockups/ov-toast.png)) |
| Shortcuts sheet | [ov-shortcuts](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-shortcuts) ([png](../mockups/ov-shortcuts.png)) |
| Offline / error page / skeletons | [x-offline](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#x-offline) ([png](../mockups/x-offline.png)), [x-error](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#x-error) ([png](../mockups/x-error.png)), [s3-skeleton](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-skeleton) ([png](../mockups/s3-skeleton.png)), [s13-skeleton](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-skeleton) ([png](../mockups/s13-skeleton.png)) |

### Intrigue: the same answer at each level (facts identical, source identical)

- **Plain** — Timshel is a Hebrew word from Genesis 4:7. Lee reads it as "thou mayest": people can choose to overcome sin. Other translations give "thou shalt" or "do thou".
- **Warm** (default) — Timshel is the Hebrew word at the heart of Genesis 4:7. Lee reads it as "thou mayest", which turns the line into a choice: people can overcome sin if they decide to. Older translations say "thou shalt" or "do thou", which sound like a promise or an order.
- **Storyteller** — One Hebrew word, timshel, sits in Genesis 4:7, and Lee spends years with it. He reads it as "thou mayest", and with that the verse stops being a promise or an order and becomes a choice: sin can be overcome, if you decide to. The older translations had it as "thou shalt" and "do thou".

All three: 2–4 sentences, source "Genesis 4:7". The dial changes voice only; a build test should assert that the cited source and named facts match across levels.

## 6. Out of scope for v1 (do not build)

Mobile and tablet layouts · kinds other than books (the Home kind-filter row ships hidden behind a flag) · reading position or progress trackers · chapter summaries · spoiler guard · notifications, badges, feeds, public profiles · local AI models.

## 7. Definition of done for a screen

1. Pixel-matches its PNG at 1440×900 (allow font-rendering differences) and its prototype deep link for behaviour.
2. Every listed state is reachable with mock data (see [frontend-plan.md](frontend-plan.md#mock-data)).
3. Uses tokens only: no raw hex, px outside the scale, or radius.
4. Passes axe (wcag2a/aa/21aa/22aa) and the checks in [accessibility.md](accessibility.md).
5. Copy matches [copy.md](copy.md) word for word.
