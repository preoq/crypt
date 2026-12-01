# Crypt v1 · design decisions (Dec 2026)

Full hand-off bundle: `~/Downloads/Projects & Tech/crypt-v1-design/` (README, tokens, component inventory, specs, 92 renders, 7 redlines, prototype). Live prototype: `https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon`

## Tokens (sampled from the mockup PDF)

- paper #F1EBDF · surface #FBF8F1 · ink #1B1A16 · ink-quiet #5E584C · ink-faint #86827D (non-text only) · rule #CCC4B7 · accent #A93D28 · selection #E2DBC9 · disabled #A59E90
- Covers: rust #883A24, ochre #C7A05D (ink text), navy #2A486A, slate #2E3A4A, plum #3E3959, olive #3E593A, orange #CB793D (ink text), brown #6A5A43, cream #E2DBC9 (ink text + ink outline)
- Fonts: Instrument Serif 400 (display/titles), IBM Plex Mono 400/500 (body/UI/labels)
- Radius 0 · 1.5px ink borders · hard shadow 5px 5px 0 ink (accent in dictionary mode) · sidebar 272 · column 640 · 8px scale

## Rules

- Accent only for mode or consequence: dictionary mode, submit arrow, other-crypt nodes/links, errors, destructive actions.
- Hard shadow only on ask box, pen, auth card, first-crypt search, flashcard, floating panels.
- No badges, dots, countdowns or discount banners; counts are facts.

## Mockup fixes applied

- Onboarding chip "+ No spoilers" → "+ Don't add extra plot"; Settings sample → "Explain simply. Don't add extra plot."
- Graph labels: priority placement, 4 candidate spots, collision hiding, zoom-based hiding, paper halo.
- Books-only sample data (Frankenstein, Middlemarch, Seven Pillars of Wisdom replace the paper/album/film/TV crypts; Babylon Berlin is Kutscher's novel).

## Open items

- Real brand marks for Google, X and the five AI providers; Pro price; graph arrow-key navigation; screen-reader and 200% zoom passes.
