# Crypt v1 · Design system

**Live prototype:** [https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon) · Specs: [design-spec.md](design-spec.md) · [design-system.md](design-system.md) · [components.md](components.md) · [interactions.md](interactions.md) · [graph-spec.md](graph-spec.md) · [accessibility.md](accessibility.md) · [copy.md](copy.md) · [frontend-plan.md](frontend-plan.md)

See the system in use: [crypt page](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle) · [dictionary mode (accent)](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s5-result) · [answer](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s4-done) · [cover palette on Home](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s13-mosaic) · [popover + hard shadow](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s3-idle-ov-menu) · [form controls](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon#s16-default).

## Token files

| File | Use |
|---|---|
| `tokens/tokens.json` | Source of truth. Edit only this, then run `node tokens/build-tokens.mjs`. |
| `tokens/tokens.css` | CSS custom properties (`--paper`, `--text-body`, `--space-2`, `--shadow-hard`…). Import once at the app root. |
| `tokens/tailwind.theme.js` | `theme.extend` for Tailwind: `bg-paper`, `text-ink-quiet`, `border-control`, `shadow-hard`, `text-display-xl`, `font-serif`, `p-2` (=16px), `duration-fast`, `z-dialog`… |

Never write a raw hex, a radius, or a size outside the spacing scale in component code. If a value is missing, add it to `tokens.json` first.

Source of truth for values: `tokens/tokens.json` (regenerate `tokens.css` and `tailwind.theme.js` with `node tokens/build-tokens.mjs`). This page says how to use them. Values were sampled from the mockup PDF at 150 dpi; where they differ from the brief's guesses, the sampled value wins and the reason is noted.

## Principles (check every screen against these)

1. **The ask box is the page.** On a crypt page only the title and the ask box are strong. Everything else is 11–13px, `ink-quiet`, or one click away.
2. **Ink, not colour.** Structure comes from 1.5px ink outlines, 1px rules and type weight. Colour exists only on book covers (tiles, swatches) and in the one accent.
3. **Rust means mode or consequence.** `accent` appears in exactly these places and nowhere else: dictionary mode (Aa tile, ask border, shadow, DICTIONARY tag, focus ring), the submit arrow, other-crypt nodes and labels in graphs, all-crypts link lines and halo, error text, destructive actions (Delete crypt, Delete account). Never a heading, an icon tint, a hover colour or decoration.
4. **Paper metaphors.** Recent = footnotes. My note = margin note (dashed box). Vocabulary rows = index cards. Cover swatches = book spines. Flashcard = a card with a hard shadow.
5. **No nagging.** No feed, badge, red dot, notification, countdown or discount banner. Counts are facts ("9 notes", "4 / 12"). Overdue goals say "Past the date" in `ink-quiet`, nothing red.

## Colour

| Token | Value | Use |
|---|---|---|
| `paper` | #F1EBDF | App background |
| `surface` | #FBF8F1 | Inputs, cards, panels, popovers, flashcard |
| `ink` | #1B1A16 | Text, borders, solid buttons, hard shadow, active sidebar row, avatar, toast |
| `ink-quiet` | #5E584C | Secondary text, labels, placeholders, theme labels |
| `ink-faint` | #86827D | Non-text only: theme dots, disabled icon strokes |
| `rule` | #CCC4B7 | Progress track, dashed list separators, empty progress segments |
| `accent` | #A93D28 | Mode or consequence (see principle 3) |
| `accent-glow` | rgba(169,61,40,.18) | All-crypts graph node halo only |
| `selection` | #E2DBC9 | Hovered list row, highlighted dropdown row, text selection |
| `disabled` | #A59E90 | Disabled solid button fill |
| `scrim` | rgba(27,26,22,.32) | Behind dialogs, command menu, find |

**Cover palette** (tiles, swatches, dropdown thumbnails). Each cover has a paired text colour that passes 4.5:1. Assign covers by hashing the crypt id into the 9 keys, so a crypt keeps its colour forever; a user cannot pick one in v1.

| Key | Bg | Text |
|---|---|---|
| rust | #883A24 | paper |
| ochre | #C7A05D | ink |
| navy | #2A486A | paper |
| slate | #2E3A4A | paper |
| plum | #3E3959 | paper |
| olive | #3E593A | paper |
| orange | #CB793D | **ink** (mockup had paper, fails) |
| brown | #6A5A43 | paper |
| cream | #E2DBC9 | ink + 1.5px ink outline (else invisible on paper) |

## Type

Two faces, both self-hosted (SIL OFL, files in `prototype/fonts/`):

- **Serif: Instrument Serif 400** (+ italic). Condensed, high contrast; matches the mockup's display face. Fallback: `'Libre Caslon Condensed', 'Times New Roman', Georgia, serif`.
- **Mono: IBM Plex Mono 400 / 500.** Fallback: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`. 500 only for solid-button labels and the segmented control.

| Style | Face | Size / line | Tracking | Used for |
|---|---|---|---|---|
| display-xl | serif | 72 / 1.0 | -0.01em | Crypt title (idle), flashcard front |
| display | serif | 56 / 1.05 | -0.01em | Onboarding titles, page titles, auth wordmark |
| title-xl | serif | 48 / 1.05 | 0 | Note title |
| title-l | serif | 36 / 1.1 | 0 | Answer title, docked crypt title, large tile |
| title-m | serif | 28 / 1.15 | 0 | Goal name, tile title, top-bar title, wordmark |
| title-s | serif | 22 / 1.2 | 0 | Vocab headword, reading title, dropdown book |
| body | mono | 15 / 1.7 | 0 | Answers, note bodies, editors |
| ui | mono | 14 / 1.5 | 0 | Inputs, sidebar rows, menus |
| small | mono | 13 / 1.55 | 0 | Recent, definitions, captions, meta lines |
| label | mono caps | 11 / 1.4 | 0.14em | RECENT, NOTE 03, legends, kind labels |
| label-l | mono caps 500 | 12 / 1.4 | 0.12em | Button labels, segmented control |

Copy rules: labels in caps mono, sentences in sentence case, no exclamation marks, no emoji, no gamified words ("streak" is allowed only as the single quiet line on Goals).

## Shape, borders, depth

- `border-radius: 0` on everything except the toast pill (999px, the one rounded object, so it reads as transient).
- Interactive elements: 1.5px `ink`. Dividers: 1px `ink` (top bars, page heads use 1.5px). List separators: 1px dashed `rule`. Margin notes, dictionary card, suggestion chips: 1px dashed `ink-quiet`.
- **Hard shadow** `5px 5px 0 ink` (measured 5px, brief said ~4) only on: ask box, pen button, auth card, first-crypt search field, flashcard, popovers/panels/dialogs (they float, so they earn it). Dictionary mode swaps it to `accent`.
- **Pressed** = `transform: translate(2px,2px)` and shadow `3px 3px`. Solid buttons press 1px with no shadow.

## Spacing and layout

8px base: 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128 (`--space-0_5` … `--space-16`).

- Sidebar 272px (measured; brief said ~285), 1.5px ink right border, sticky, full height. Folds to nothing; below 1280px viewport it auto-folds and the wordmark + unfold button sit top-left.
- Reading column 640px centred in the main area (ask 560 + gap 16 + pen 64). Note page column 560. Onboarding column 560. Jot editor 720.
- Focus views: 76px top bar with a 1.5px rule; no sidebar.
- Desktop only, ≥1280px. No mobile layouts in v1.

## Buttons and controls

| Variant | Look | Examples |
|---|---|---|
| Solid | ink fill, paper caps label 12px/500, 48 or 36 tall | CONTINUE, DONE, CREATE ACCOUNT, FLASHCARDS |
| Outline | 1.5px ink, transparent | EDIT, RECENTER, TEST, SHOW AS LIST, STILL LEARNING |
| Icon square | 48 (graph, globe), 36 (top bar, home), 64 (pen) | |
| Ghost | ink-quiet caps, no box | ← BACK, SKIP, CANCEL |
| Danger | 1.5px accent outline, accent label; hover fills accent | DELETE ACCOUNT |
| Danger solid | accent fill, paper label | Confirm in delete dialogs |

States: hover (solid → #33312B; outline → surface fill; ghost → ink text), focus (ring), active (pressed), disabled (solid → `disabled` fill, paper text, `cursor:not-allowed`), loading (label hidden, blinking block caret, `aria-busy`).

Chips: **suggestion** = dashed `ink-quiet`, "+ Label", becomes solid ink border with "✓" once added. **Filter** = solid 1px ink, inverted (ink fill) when `aria-pressed=true`, count after the name ("Dune 6").

## Icons

Thin line, 20px box, 1.5px stroke, square caps, `currentColor`. Full set (drawn in `prototype/icons.js`; replace with any library at the same weight, e.g. Lucide at strokeWidth 1.5, if preferred):

command, plus, sidebar (fold), search, graph, globe, pen, arrowRight (submit), arrowLeft, chevronLeft (back), chevronDown/Up (account), more (⋯), lock, external (↗), cards (flashcards), close, check, book, vocab, rename, target (goal), export, settings, trash, home, logout, upgrade, recenter, list (show as list), key, offline, flip (intrigue), link (why linked), keyboard, zoomIn, zoomOut.

Brand marks (Google, X, Anthropic, OpenAI, Gemini, OpenCode, DeepSeek) are **not** drawn: take each from its official brand kit, monochrome ink, 20px, inside the 48px square. The prototype shows monograms as stand-ins.

## Motion

- 150ms (`--motion-fast`) for hovers, presses, popovers; 200ms (`--motion-base`) for panel fades/slides and the flashcard flip; 400ms ease-out (`--motion-camera`) for graph recenter. Easing `cubic-bezier(0.2,0,0,1)`.
- Answers stream token by token (~45ms per word), no bounce, no fade per token. A block caret blinks during thinking (1s, steps).
- Graphs auto-rotate very slowly (≈0.07°/frame) until the first interaction; never under reduced motion.
- `prefers-reduced-motion: reduce`: every duration 0, caret solid, no auto-rotate, flip is an instant swap.

## Focus

`outline: 2px solid ink; outline-offset: 2px` on every focusable element via `:focus-visible`. Inside dictionary mode the ring is `accent`. The ask box shows its ring at 4px offset so it clears the hard shadow.
