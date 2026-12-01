# Crypt v1 · Copy deck

**Live prototype:** [https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon](https://claude.ai/artifact/4BJy2ULY4VnozqxYX79gon) · Specs: [design-spec.md](design-spec.md) · [design-system.md](design-system.md) · [components.md](components.md) · [interactions.md](interactions.md) · [graph-spec.md](graph-spec.md) · [accessibility.md](accessibility.md) · [frontend-plan.md](frontend-plan.md)

Every fixed string in the UI, so the build can put them in one `strings.ts` and nobody rewrites them. `{braces}` are variables. Labels marked CAPS are written in sentence case here and uppercased by CSS (`text-transform`), so screen readers don't spell them out.

## Voice rules

- Short, plain, calm. Say what happened and what to do next.
- Sentences in sentence case; labels and buttons in CAPS via CSS.
- No exclamation marks, emoji, "Oops", "Awesome", "Great job", streak hype, urgency or guilt.
- Counts are facts: "9 notes", "4 / 12", "8 to go". Never "Only 2 left!".
- Private things always say "Private · never read by AI".
- Answers: 2–4 sentences, always with a source line, never opinions.

## Global

| Key | String |
|---|---|
| app.name | Crypt |
| skip | Skip to the ask box |
| plural.note | {n} note / {n} notes |
| plural.word | {n} word / {n} words |
| plural.crypt | {n} crypt / {n} crypts |
| plural.goal | {n} goal / {n} goals |
| private | Private · never read by AI |
| private.short | Private |
| kbd.footer | ↑↓ move · ↵ open · esc close |
| back | ← Back |
| skip.button | Skip |
| continue | Continue |
| done | Done |
| cancel | Cancel |
| close.aria | Close |

## S1 Sign in

| Key | String |
|---|---|
| auth.tab.login / signup | Log in / Sign up |
| auth.google.aria / x.aria | Continue with Google / Continue with X |
| auth.or | Or |
| auth.email / password | Email / Password |
| auth.submit.signup / login | Create account / Log in |
| auth.switch.toLogin | Have an account? **Log in** |
| auth.switch.toSignup | New here? **Sign up** |
| auth.error.email | Enter a full email address, like name@domain.com. |
| auth.error.password | Use at least 12 characters. |
| auth.error.credentials | That email and password don't match. |
| auth.error.oauth | {Google} sign-in didn't finish. Try again, or use email. |

## S2 Onboarding

| Key | String |
|---|---|
| ob.progress.aria | Step {n} of 4 |
| ob.name.title / placeholder | Your name / Your name |
| ob.ai.title | Your AI |
| ob.ai.cloud / tag | Crypt Cloud / Default |
| ob.ai.own | My own key |
| ob.ai.cloud.caption | Free includes a monthly number of asks. Dictionary lookups are unlimited. |
| ob.ai.key.placeholder | sk-ant-… (per provider: sk-…, AIza…, etc.) |
| ob.ai.key.test | Test |
| ob.ai.key.testing | Testing the key… |
| ob.ai.key.valid | Key works · {model} |
| ob.ai.key.invalid | That key was refused. Check it was copied in full. |
| ob.ai.key.caption | Encrypted · no local models |
| ob.ins.title / placeholder | Instructions / Anything Crypt should keep in mind |
| ob.ins.chips | + Explain simply · + Don't add extra plot · + Two lines max |
| ob.ins.chip.sentences | Explain simply. · Don't add extra plot. · Keep answers to two lines. |
| ob.first.title | Your first crypt |
| ob.first.placeholder | Search for the book you're reading |
| ob.first.searching | Searching books… |
| ob.first.none | No books match "{q}". |
| ob.first.useText | + Use "{q}" as the title |
| ob.first.kind | Book |
| ob.first.create | Create crypt |

## S3–S5 Crypt page

| Key | String |
|---|---|
| crypt.meta | {author} · {n} notes |
| crypt.graph.aria / reading.aria | Crypt graph / Further reading |
| crypt.menu.aria | Crypt menu |
| ask.placeholder | Ask anything… |
| ask.aria | Ask about this book |
| ask.submit.aria | Ask |
| ask.aa.aria | Dictionary mode, {on/off} (⌘D) |
| ask.pen.aria | Jot a private note (⌘J) |
| recent.label | Recent |
| recent.line | {term} — {gloss} |
| crypt.empty.hint | Ask about anything you meet in the book. Answers are saved here as notes. |
| answer.breadcrumb | ↳ {question} |
| answer.thinking.sr | Thinking |
| answer.slow | Still thinking… |
| answer.meta | {source} · saved as a note · open |
| answer.reading.label | Further reading · optional |
| answer.unverified | Couldn't verify this · not saved |
| answer.unverified.more | No source backed this answer, so it stays out of your notes. **Save it anyway** |
| answer.error | The model didn't answer: your {provider} key was refused. Nothing was saved. |
| answer.error.generic | The model didn't answer. Nothing was saved. |
| answer.error.retry / settings | Try again / Check key in settings |
| answer.limit | You've used this month's asks. **Add your own key** or **go Pro**. Dictionary lookups still work. |
| dict.placeholder | Look up a word… |
| dict.tag | Dictionary |
| dict.aria / submit.aria | Dictionary lookup / Look up |
| dict.on.sr | Dictionary mode on |
| dict.added | Added to **vocabulary** · {n} words |
| dict.notFound | No entry for "{q}". **Try the ask box?** |
| rename.hint | Enter to save · Esc to cancel |

## S6 Note page

| Key | String |
|---|---|
| note.label | Note {nn} |
| note.edit / done / cancel | Edit / Done / Cancel |
| note.types | Word · Person · Place · Idea |
| note.mine.prefix | My note: |
| note.mine.add | + Add a margin note |
| note.mine.caption | Private · never read by AI · saved as you type |
| note.linked | Linked |
| note.source | Source |
| note.editor.caption | Markdown · your note below stays private |
| why.aria | Why is this linked? |
| why.label | Why linked |
| why.open / dismiss | Open in graph → / Dismiss link |

## S7 Jot

| Key | String |
|---|---|
| jot.title.placeholder | Untitled thought |
| jot.body.placeholder | A thought, a quote, a question. Markdown works. |
| jot.footer | Saved to {crypt} as you type · link other notes with [[ ]] · private |
| jot.saved | Saved to {crypt} · just now · private, never read by AI |

## S8 Further reading

| Key | String |
|---|---|
| reading.title / count | Further reading / {n} saved |
| reading.newTab.sr | (opens in a new tab) |
| reading.empty | Nothing saved yet. Answers sometimes suggest one or two things to read; they land here when you open them. |

## S9 / S14 Graphs

| Key | String |
|---|---|
| graph.label | Graph |
| graph.list / graph | Show as list / Show as graph |
| graph.recenter | Recenter |
| graph.legend | Note · Theme · Other crypt · Private |
| graph.hint | Drag to rotate · scroll to zoom · hover to peek, click to pin |
| graph.open | open → |
| graph.sparse.title | Two notes so far. |
| graph.sparse.body | Ask a few more questions and the map fills in. Themes and links to other crypts appear on their own. |
| graph.list.groups | Notes · Themes · In other crypts · Private notes |
| graph.aria | 3D graph of {crypt}: {n} notes and themes. Use Show as list for a text version. |
| all.title / label | All crypts / Links found automatically |
| all.legend | Crypt · Note · Similar idea |
| all.hint | Drag to rotate · scroll to zoom · click a crypt to open it · click a line to see what links them |
| all.side.label | Shared idea |
| all.side.count | {n} links |
| all.dismiss | Dismiss link |
| all.list.title | {n} links between {m} crypts |

## S10–S12 Vocabulary and flashcards

| Key | String |
|---|---|
| vocab.title / all | Vocabulary / All vocabulary |
| vocab.flashcards | Flashcards |
| vocab.allLink | All vocabulary across crypts → |
| vocab.empty | No words yet. Turn on Aa in the ask box and look one up; it lands here. |
| vocab.filter.all | All {n} |
| fc.label | Flashcards · {i} / {n} |
| fc.flipHint | Space or click to flip |
| fc.still / knew | Still learning / Knew it |
| fc.done.label | Round done |
| fc.done.result | {k} knew · {s} still learning |
| fc.redo | Redo misses |

## S13 Home

| Key | String |
|---|---|
| home.search | Search crypts |
| home.graph.aria / new.aria | All-crypts graph / New crypt (N) |
| home.tile.kind / done | Book / Done |
| home.tile.foot | {author} · {year} · {n} notes |
| home.empty | + Add the book you're reading |
| home.footer | {n} crypts · {m} notes |
| home.filters (dormant) | All · Books · Films · TV · Documentaries · Papers · Albums |

## S15 Goals

| Key | String |
|---|---|
| goals.title | Goals |
| goals.streak | {n}-day streak · best {m} |
| goals.progress | {done} / {target} |
| goals.sub | {description} · by {date} · {n} to go |
| goals.complete | Complete |
| goals.overdue | Past the date · {n} to go |
| goals.new | + New goal |
| goals.form | Title · Description · optional · Target · Deadline · optional · Add goal |
| goals.empty | No goals yet. A goal counts crypts you mark as done, like "Read 12 books this year". |
| goals.error.target | Pick a number of 1 or more. |

## S16 Settings

| Key | String |
|---|---|
| settings.title / saved | Settings / Saves automatically |
| settings.profile / name / email | Profile / Name / Email |
| settings.ai | AI provider |
| settings.ai.inUse | In use |
| settings.ai.left | {n} of this month's asks left · resets {date} |
| settings.ai.pro | Pro · higher monthly ask limit |
| settings.instructions | Custom instructions |
| settings.instructions.sample | Explain simply. Don't add extra plot. |
| settings.lookups / toggle / caption | Lookups / Start searches in dictionary mode / The Aa toggle starts on in every crypt. |
| settings.intrigue / caption | Intrigue / How answers sound. The facts never change. |
| intrigue.levels | Plain · Warm · Storyteller |
| settings.delete.head / body / button | Delete account / Removes every crypt, note and word. This can't be undone. / Delete account |

## Overlays

| Key | String |
|---|---|
| menu.items | Vocabulary · Rename · Mark as done / Mark as not done · Add to a goal · Intrigue (Pro) · Export (.zip) · Settings · Delete crypt |
| account.items | Home · Goals · All vocabulary · Settings · Shortcuts · Upgrade to Pro · Log out |
| cmdk.placeholder | Type a command or a crypt |
| cmdk.groups | Actions · Crypts · Settings |
| cmdk.actions | Ask about {crypt} · Toggle dictionary mode · Jot a note · New crypt · Open crypt graph · Flashcards |
| find.notes.label | Notes in {crypt} |
| find.crypts.label | Crypts |
| find.private.caption | Private notes are matched by plain text on your device; AI never reads them. |
| intrigue.free | Pro lets you choose how answers sound. The facts stay the same at every level. |
| intrigue.pro | Same facts, same source. Only the voice changes. |
| intrigue.seePro | See Pro |
| upgrade.label / name | Plan / Crypt Pro |
| upgrade.rows | Intrigue dial. Choose plain, warm or storyteller answers. Facts stay the same. · More asks each month. Higher limit on Crypt Cloud. · Everything else, including dictionary mode and your own key, stays free. |
| upgrade.price | {price} a month |
| upgrade.notNow / go | Not now / Go Pro |
| newCrypt.title | New crypt |
| goalPicker.label / caption | Add {crypt} to / Counts once the crypt is marked as done. |
| confirm.crypt.title / body | Delete {crypt}? / Its {n} notes, {w} words and {r} reading links go with it. This can't be undone. |
| confirm.crypt.button | Delete crypt |
| confirm.account.title / body | Delete your account? / All {c} crypts, {n} notes and {w} words are removed for good. Export first if you want a copy. |
| confirm.account.type | Type DELETE to confirm |
| toast | Exported · {file} / Key saved / Link dismissed / Marked as done |
| offline | You're offline. Notes you write are kept and save when you're back. Asks and lookups wait. |
| error.title / body | Something broke on our side. / Your notes are safe. Try again in a moment. |
| error.retry / home / ref | Try again / Go home / Error {code} · ref {id} |
| shortcuts.title | Keyboard shortcuts |
