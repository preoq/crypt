# Crypt v1 · Component library

**Live prototype:** [https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon) · Specs: [design-spec.md](design-spec.md) · [design-system.md](design-system.md) · [components.md](components.md) · [interactions.md](interactions.md) · [graph-spec.md](graph-spec.md) · [accessibility.md](accessibility.md) · [copy.md](copy.md) · [frontend-plan.md](frontend-plan.md)

Props: [../components/inventory.ts](../components/inventory.ts). Styles to copy: `prototype/styles.css` (same class names).

## See each component live

| Component | Deep link |
|---|---|
| AskBox (ask / dictionary / docked / disabled) | [ask](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle) · [dictionary](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s5-typing) · [docked](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-done) · [limit](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-limit) |
| Answer states | [thinking](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-thinking) · [streaming](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-streaming) · [done](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-done) · [unverified](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-unverified) · [error](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-model-error) |
| DictionaryCard | [result](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s5-result) · [not found](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s5-not-found) |
| KeyField + ProviderPicker | [testing](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2b-testing) · [valid](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2b-valid) · [invalid](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2b-invalid) |
| BookPicker | [searching](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-searching) · [results](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-results) · [no matches](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-no-matches) · [selected](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2d-selected) |
| Chips | [suggestion](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s2c-chips-added) · [filter](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s11-filtered) |
| MarginNote, LockGlyph, LinkedList, WhyPopover | [view](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-view) · [tooltip](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-lock-tooltip) · [editing](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-annotate) · [why](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s6-why) |
| Flashcard | [front](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s12-front) · [back](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s12-back) · [end](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s12-end) |
| CryptTile | [mosaic](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic) · [empty](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-empty) |
| GoalRow, GoalForm | [rows](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s15-list) · [form](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s15-new-goal) |
| IntrigueDial | [locked](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-intrigue-locked) · [pro](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-intrigue-warm) · [in settings](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-default) |
| Menus and panels | [crypt menu](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-menu) · [account](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-account) · [⌘K](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-cmdk) · [⌘O](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-find-crypt) · [add to goal](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-goal-picker) |
| Dialogs | [confirm](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-confirm-delete) · [typed confirm](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-default-ov-confirm-account) · [upgrade](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-upgrade) · [new crypt](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic-ov-new-crypt) · [shortcuts](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-shortcuts) |
| Toast, offline, error, skeleton | [toast](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-toast) · [offline](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#x-offline) · [error](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#x-error) · [skeleton](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-skeleton) |

Props interfaces: `components/inventory.ts` (type-checked). Live reference: same class names in `prototype/styles.css`. Every interactive component has these states unless a row says otherwise: **default · hover · focus-visible · active/pressed · disabled · loading · error**.

## Primitives

| Component | Anatomy | Variants / sizes | States worth noting | Tokens |
|---|---|---|---|---|
| **Button** | label (caps mono 12/500), optional leading icon 16, optional `Kbd` | solid, outline, ghost, danger, danger-solid · md 48 / sm 36 | loading = label hidden + blinking caret, `aria-busy`; disabled solid = `disabled` fill | ink, paper, disabled, accent, label-l, control |
| **IconSquare** | 1.5px square, centred 20px icon | 48 (graph, globe), 36 (top bars, home), solid (home +) | `aria-pressed` inverts; hover surface fill | ink, surface, icon-square |
| **IconButton** | bare 32px hit area | — | hover `selection` fill | selection |
| **PenButton** | 64×64 surface square, pen icon, hard shadow | — | pressed shifts 2px into shadow | shadow-hard, ask-height |
| **Chip** | 32 tall, 12px mono | suggestion (dashed ink-quiet, "+"), filter (solid ink, count) | suggestion added → solid + "✓"; filter pressed → ink fill | ink-quiet, ink |
| **Kbd** | 10px mono, 1px ink-quiet box | — | — | ink-quiet |
| **Label** | 11px caps mono, 0.14em | quiet (default), ink (section heads like LINKED), accent (DELETE ACCOUNT head) | — | label |
| **TextField** | 48 tall (lg 56 + hard shadow), surface, 1.5px ink, 12px padding | md, lg | error: accent border + accent 12px message under the field, `aria-invalid`, `aria-describedby` | surface, accent |
| **UnderlineInput** | serif 36, 1.5px ink underline, no box | — | placeholder ink-quiet | title |
| **TextArea** | surface, 1.5px ink, 12px padding, min 168 | — | — | surface |
| **KeyField** | TextField + joined outline TEST button + status line + caption "Encrypted · no local models" | — | idle · testing (caret in TEST, "Testing the key…") · valid (check + "Key works · {model}") · invalid (accent ✕ + message, accent border) | accent |
| **ProviderPicker** | 5 IconSquares, radiogroup | — | selected = ink fill | ink |
| **ChoiceRow** | 52 tall row, label left, caps tag right | checked (1.5 ink, surface) / unchecked (1px ink-quiet, transparent) | — | |
| **Segmented** | joined buttons, 1.5px ink | md 40, sm 32 | checked = ink fill | label-l |
| **Toggle** | 40×22 box, 13px knob | — | on = ink fill, paper knob | |
| **ProgressBar** | 3px, ink on `rule` track | — | complete = full ink | rule |
| **StepProgress** | 4 segments 28×3, gap 4, top-right | — | done/current = ink, rest = rule | |
| **Swatch** | cover colour block, serif initials bottom-left | xs 22×30, sm 40×56, lg 64×92 | — | cover-* |
| **Avatar** | 28 ink square, serif initial | — | — | |
| **LockGlyph** | lock icon | 10/12/14 | focusable when standalone; tooltip "Private · never read by AI" | |
| **Caret** | block 0.55em × 1.15em | — | blinks 1s steps; solid under reduced motion | |
| **Skeleton** | dashed `selection` stripes (paper-like ruled lines), no shimmer | line, title, box, tile | — | selection, rule |

## Composites

| Component | Anatomy | States | Notes |
|---|---|---|---|
| **AskBox** | [Aa 32 tile] [input "Ask anything…"] [DICTIONARY tag, dict only] [→ submit, accent] | ask · dictionary · typing · disabled (limit) · focus (ring 4px offset) | hero: 560×64 in a 640 row with PenButton; docked: fixed bottom of column, paper fade above. Dictionary: border, shadow, Aa fill, ring = accent; placeholder "Look up a word…"; `aria-pressed` on Aa + live region "Dictionary mode on". Submit disabled when empty. |
| **RecentList** | caps RECENT + max 3 lines "underlined term — gloss" | — | small 13px, ink-quiet gloss, ink term. Hidden on a brand-new crypt; replaced by one hint line. |
| **Answer** | breadcrumb "↳ question" · title-l · body · meta "Source · saved as a note · open" · dashed rule · FURTHER READING · OPTIONAL + ≤2 ReadingRows | thinking (breadcrumb + caret) · streaming (title + growing body + caret) · done · unverified ("Couldn't verify this · not saved", no reading, "Save it anyway" link) · model-error (accent-outlined notice + TRY AGAIN + settings link) · limit (breadcrumb only; message under docked ask box) | Body 2–4 sentences. Never saved without a source. |
| **DictionaryCard** | dashed ink-quiet box: headword title-s 26 · "pos · pronunciation" · definition body · "Added to vocabulary · N words" | result · not-found ("No entry for 'xyz'. Try the ask box?" → switches to ask mode, keeps text) | No AI. |
| **MarginNote** | dashed ink-quiet box, lock glyph, "My note:" | view · lock tooltip · editing (ink border, textarea, caption "Private · never read by AI · saved as you type") · empty (dashed `rule` row "+ Add a margin note") | Never sent to AI. |
| **LinkedList** | caps LINKED, bullet list of underlined titles + grey context | — | cross-crypt links get a link icon button → WhyPopover |
| **WhyPopover** | WHY LINKED · "A ↔ B" serif · crypts caps · reason · OPEN IN GRAPH → · DISMISS LINK | — | popover, hard shadow, `role=dialog` |
| **ReadingRow** | Swatch + title ↗ (+ caps author · year on page) + one line | compact (in answers, sm swatch) · page (lg swatch, title-s) | opens in a new tab; sr-only "(opens in a new tab)" |
| **VocabRow** | serif headword + 11px "pos · pronunciation" + definition; optional crypt caps right | — | dashed separators |
| **Flashcard** | 560×340 surface card, hard shadow; front: counter top-left, word display-xl, hint; back: pos/pron top-left, crypt top-right, word title-l, definition | front · back · flipping (scaleX 1→0→1, 200ms) · end | whole card is a button; Space flips |
| **CryptTile** | cover fill; BOOK label top-left, DONE top-right if done; serif title; foot "author · year" / "N notes" | hover lifts 2px with 4px ink shadow; focus ring | sizes: see S13 rule |
| **GoalRow** | title-m name, "x / n" right, ProgressBar, grey sub line | active · complete (✓ COMPLETE label, full bar) · overdue ("Past the date · n to go", quiet) | |
| **GoalForm** | dashed box: Title, Description (optional), Target, Deadline (optional), CANCEL / ADD GOAL | default · error (target < 1) | inline, replaces "+ New goal" row |
| **IntrigueDial** | 3-stop segmented: PLAIN · WARM · STORYTELLER (sm) | free: lock + PRO tag, buttons ink-quiet, any click → UpgradeSheet · pro: WARM default | facts identical at every level; preview in [design-spec.md](design-spec.md#intrigue-the-same-answer-at-each-level-facts-identical-source-identical) |
| **BookPicker** | lg TextField with hard shadow + listbox (swatch xs, serif title, author · year, BOOK label) + "+ Use '<text>' as the title" | empty · searching (caret + "Searching books…") · results (first row highlighted) · no-matches · selected (single confirmed row with ✓) | used in onboarding S2d and the New crypt dialog |

## Shells

| Shell | Contents |
|---|---|
| **AppShell** | Sidebar (272) + main. Main carries a top-right corner slot (⋯ on crypt pages). |
| **Sidebar** | "Crypt" wordmark (title-m) · ⌘ · + · fold toggle; "Search notes ⌘O" field (40 tall); crypt rows (40 tall, 12px x-padding, count right in 12px ink-quiet; active row ink fill + paper text); dashed rule; account row (Avatar, name, chevron) at the bottom. AccountMenu opens upward above it. |
| **FocusView** | 76px top bar: back chevron, serif title-m, caps label (NOTE 03, GRAPH, FLASHCARDS · 3 / 10), right actions; 1.5px rule. |
| **PreAppShell** | Wordmark top-left (24/32), StepProgress top-right (onboarding only), 560 column with 150px top padding. |
| **PageHeader** | "‹ CRYPT NAME" caps back link, display title, right meta (count) and optional action, 1.5px rule under. |

## Overlays

| Overlay | Anatomy | Behaviour |
|---|---|---|
| **Crypt menu (⋯)** | 260 wide popover, surface, 1.5px ink, hard shadow; items 38 tall with 16px icon: Vocabulary · Rename · Mark as done / not done · Add to a goal · Intrigue (PRO tag) · Export (.zip) · Settings · dashed rule · Delete crypt (accent) | Opens below ⋯, right-aligned. ↑↓ moves, Enter selects, Esc closes and returns focus to ⋯. Rename = inline UnderlineInput replaces the title ("Enter to save · Esc to cancel"). |
| **Command menu ⌘K** | 560 panel at 18vh, scrim; search row 56 tall; groups ACTIONS / CRYPTS / SETTINGS with shortcut Kbds; footer "↑↓ move · ↵ open · esc close" | Typing filters all groups; first result highlighted; Enter runs. |
| **Find ⌘O** | same panel. Home: crypts (swatch, title, notes). Crypt: notes (title, snippet, type); private notes match by plain text, marked PRIVATE; caption under results says private notes are never read by AI | Enter opens. |
| **Account menu** | popover opening upward from the account row: Home · Goals · All vocabulary · Settings · Shortcuts (?) · dashed · Upgrade to Pro · Log out | |
| **Intrigue popover** | dial + one-line explanation + preview of the same answer | Free: dial locked, SEE PRO button. |
| **Upgrade sheet** | 480 dialog: PLAN label, "Crypt Pro" display, three rows (Intrigue dial, More asks, what stays free), price placeholder, NOT NOW ghost + GO PRO solid | No countdown, no discount, no strike-through prices. |
| **New crypt dialog** | 560 panel: title-l "New crypt", BookPicker, CANCEL + CREATE CRYPT (disabled until a pick) | `N` opens it (no field focused). |
| **Add to a goal** | 300 popover: caps "Add East of Eden to", checkable goals, dashed, "+ New goal", caption "Counts once the crypt is marked as done." | |
| **Confirm dialog** | 440 dialog, `role=alertdialog`: title-m question, one consequence sentence, ghost CANCEL (initial focus) + accent-solid confirm. Account deletion adds "Type DELETE to confirm". | Esc/scrim cancels. |
| **Toast** | bottom-centre ink pill 40 tall, paper 13px text, `role=status` | 3s, then removes. Messages: Exported · Key saved · Link dismissed · Marked as done. |
| **Offline banner** | 36px ink bar fixed top: offline icon + "You're offline. Notes you write are kept and save when you're back. Asks and lookups wait." | Ask submit queues nothing; it shows the same line under the box. |
| **Error page** | pre-app shell, display "Something broke on our side.", body line, TRY AGAIN + GO HOME, caps error ref | |
| **Skeletons** | crypt page: title bar, meta bar, dashed ask outline, two lines; home: tile blocks in `selection` | Shown after 300ms of waiting only (no flash on fast loads). |
| **Shortcuts sheet** | 520 dialog, table of action / Kbd with dashed rows | `?` opens it. |
