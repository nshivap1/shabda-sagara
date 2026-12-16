# शब्दसागरः · Śabdasāgaraḥ — Ocean of Words

| | |
|---|---|
| **Id** | `shabda-sagara` (permanent; folder name) |
| **Status** | built v2.2.0 (beta: the kośa pack and the game-local Sanskrit are not signed by a human reviewer) |
| **Kind / inspired by** | daily — after *Krillion* (krillion.io): seven open prompts, one typed answer each, the rarer the answer the deeper you sink |
| **Skills / levels** | shabdakosha (primary), kriyapada, vibhakti, krdanta, samasa · L1–L5 |
| **Modes** | daily · endless · practice |
| **Session** | 4–6 minutes, 7 prompts |
| **Build size** | L |

Version 2 re-cuts the prompts after the owner played version 1: prompts are one sentence and Krillion-sized
("Name a word for water", not "a number 1–10" and not "people"), and any attested word that fits scores. The
inputs to this document are `/home/claude/notes/v2-spec.md` (the shared spec), `krillion-r2.md` (why),
`kosha-research.md` (the word pack), `ui2-report.md` (title screen, animation, copy) and `glide-report.md`
(swipe typing). Version 2.1 (code round 3, 16 Dec) applies the fix list `/home/claude/notes/v2-fixlist.md`
(decisions D1–D8, code fixes 1–12) after the UX review `review-ux-v2.md`; what changed and how it was verified is
in `/home/claude/notes/code-round3.md`. The word pack is described in `kosha/README.md`.

## Learning objective

Recall Sanskrit words by meaning, class, world and shape, and reach past the first word that comes to mind.
A learner who knows जलम् is paid to remember उदकम्, and is shown that सलिलम् exists. Rarity is the lesson:
the scoring makes the second and third synonym worth more than the first.

## Why people come back

One dive a day that is the same for everyone, a depth to beat, a seven-emoji card to share, and one jewel per
prompt that the dive log keeps hidden until asked for.

## Core loop

1. **Title screen.** The sea at its surface, one line of rules, **Dive**. The word lists load behind it. A first
   visit opens here, never under a help sheet (manifest `titleScreen`); How to play is behind the bar's **?**.
2. **Prompt** (×7). One sentence ("Name a musical instrument") and, where the catalogue gives one, a Sanskrit
   chip. A three-second preview, then the clock (none in practice).
3. **Answer.** One word, typed on the akṣara keyboard, swiped over it, or typed in Roman letters on a physical
   keyboard. ⏎ submits.
   - An answer of the prompt (its nominative or its bare stem) is **accepted** and ends the round.
   - A word one named slip from exactly one answer earns a **question** ("Did you mean …?"); yes scores one tier lower.
   - Anything else is **refused** and the round stays open: only time is lost. A real word that belongs to
     another card is told where ("Filed under Trees.").
   - Hint (meaning, then first akṣara and length) and pass (two taps) are on the status row.
4. **Reveal.** Tier, word, points, and the diver sinks by 100 yojanas per point. The word's meaning is printed
   only when it is the word's own (a member whose gloss is the prompt's own gloss is printed alone). A kośa-only
   word carries a small "kośa" mark, followed by its source only when a reader can look it up: a numbered locus
   ("Amarakośa 2.5.1") or the epic it is attested in ("Rāmāyaṇa"); "dictionary", "corpus (DCS)", "curated list"
   and "course vocabulary" are never shown (`locusOf` in `content.ts`). No tier remarks ("Everyone knows this one.").
5. **Dive log.** Depth, world, the seven rows, each prompt's jewel on request, share, finish.

A word scores once per dive. The seven worlds below the sea are 10,000 yojanas apart (Bhāgavata Purāṇa 5.24.7);
seven jewels reach Pātāla.

## Sanskrit rules

### Two layers of answers

| | Head | Tail |
|---|---|---|
| What | words and forms of the platform packs (`@content/vocab`, `shabda`, `dhatu`, `samasa`) | the game-local kośa pack, `kosha/pack.json` + `kosha/catalog.json` |
| Evidence | the packs' own verification | attested in at least two independent source families, nominative confirmed twice, category given by a source (Amarakośa ontology or synonym group, DCS sense tree, a Monier-Williams gloss pattern measured at ≥ 95 %, or a hand-keyed lore list whose every item is machine-confirmed as a headword) |
| In the catalogue | `rarity` 0–299; a platform item id (`headId`) where one stands behind the word | `rarity` 300–999, `headId` null |
| Accepted on | exact spelling: nominative or bare stem | the same |
| Hints | yes (any member with rarity under 300) | never |
| Mastery events | only where the catalogue gives a `headId` | never |
| Reveal | word, meaning, the tier's remark | word, meaning, a "kośa" mark and the source (`AK 1.10.3`) |

- **Closed world, kept.** Every accepted string is a pack form or a row of the kośa pack. No online judge, no
  model at answer time, nothing generated or derived by the game. The game never changes a row; a malformed
  file stops the load with an error that names the row.
- **Members of 100–299 without a `headId`** (lore heads such as Rāma and the nakṣatras, and a reviewed table of
  best-known synonyms) are taught words for tiering and hints, but give no mastery event.
- **Verb prompts** take the present "he / she" form; a root is not an answer and no stem is derived for a verb row.
- **Homographs.** A typed spelling is accepted if any entry under it is a member of the prompt. Where two
  entries share a stem, the stem belongs to the better-scoring one. (The catalogue lists one spelling at most
  once per prompt, so two entries never compete for a nominative; if they did, the better-scoring is kept.)
- **Secondary senses are real.** वनम् is a word for water (Amarakośa). Such answers are rare by `rarity`, and
  the reveal's gloss and source say why they counted.
- **Not reviewed by a human.** The kośa pack is machine-verified only. `kosha/REVIEW.md` lists what a Sanskrit
  reviewer must sign. Treat every tail word as release-candidate.

### Licences (read before shipping anything commercial)

- Digital Corpus of Sanskrit: CC BY 4.0. Clean.
- Amarakośa knowledge net (University of Hyderabad): in a GPL-2 code repository with no data licence of its own.
  Shipping its class columns plausibly makes the data file GPL. An explicit data licence should be asked for.
- Monier-Williams, Apte, Śabdakalpadruma (Cologne): CC BY-NC-SA 3.0. They are used for lookup only: the pack
  stores the fact (this word is attested, with this gender, in this class), never dictionary text. Glosses are
  our own wording, an Amarakośa head word, or a platform gloss. Whether a membership list derived from those
  glosses is itself an adaptation is an open legal question; it matters if Samskuru or a spin-off is ever commercial.

### Spelling tolerance: a question, never a silent correction

Unchanged from version 1 except rule 2d.

1. Only an exact answer or its bare stem is accepted outright.
2. A typed word that matches nothing is compared, sound by sound (SLP1), with the accepted spellings of the
   prompt. It earns a suggestion only if:
   a. the first sound is the answer's own (one exception: ज्ञ typed as ग्य);
   b. the ending, from the last vowel on, is the answer's own (one exception: a missing final virāma);
   c. the rest differs only by named slips within a budget: vowel length, ए/ऐ, ओ/औ, ऋ as रि/रु/र, ज्ञ as ग्य,
      aspiration, dental/retroflex, sibilants, nasals and anusvāra, ब/व, a doubled consonant (0.5 each); two
      neighbouring sounds swapped (1). Budget by length: up to 3 sounds none; 4–5 0.5; 6–9 1; 10 or more 1.5
      (1 at L4, 0.5 at L5);
   d. **one answer is meant.** A single close answer with no rival is suggested. Among several, a taught word
      (rarity under 300) is suggested when every other close answer is a kośa-only word that is no closer: a
      rare tail word never crowds out a familiar one and is never offered in its place. Two taught words, or a
      tail word strictly closer, give "Check the spelling."
3. A typed text that is itself known (a pack word, form, stem or root; a sentence, verse or sandhi word; a
   compound member; a number word; any kośa word or its stem; one of the game's own names) is never a slip:
   it is refused as known elsewhere, and never offered as the target of another word's suggestion.
4. A word that shares everything but its ending with an answer is refused as "Another ending."
5. A suggestion taken scores one tier lower, and its mastery event is recorded as not yet correct.
6. A Roman typist's final `h` is read as a visarga when the word is not otherwise known.

### Roman typing

Harvard-Kyoto letters on a physical keyboard (`gacchati`, `rAmaH`), with `aa ii uu ee oo`, `sh`/`Sh`, `w`, `x`
and `:`. Each key is transliterated on the whole word, so the entry always holds well-formed Devanagari.

### Glide (swipe) typing

- **Input.** A finger or mouse drawn over the keys of a word enters the whole word. A press that never leaves
  its key is a tap and types that key, exactly as before. The strip above the keys shows up to three candidates;
  tapping one swaps the word. ⌫ straight after a swipe removes the whole word. A swipe only fills the entry.
- **Dictionary.** One list for every prompt: all kośa words (weight = a quarter of the word's lowest rarity in
  any prompt) and all platform spellings (weight = their rank in the lexicon). The keyboard cannot see the
  current prompt, so the strip cannot give answers away.
- **Thresholds** (key units = the median letter-key width): less than 0.4 of travel is a tap; a flick under
  60 ms that stays within 0.8 is a tap; anything starting on ⌫ or ⏎ is never a swipe; first and last key within
  0.75; a best candidate farther than 0.70 from the path is offered but not inserted, farther than 1.15 nothing
  is offered; a runner-up within 1.0 of the best cost marks the strip as ambiguous.
- **Off switch.** "Swipe typing" (a switch) on the title screen, kept in the game's store (`glide`). Off: the plain keyboard, no strip.
- **Known weakness.** Words one neighbouring key apart: -थः/-तः, -थाम्/-ताम्, इ/ई, ए/ऐ, final -म् against -ः.
  The right word is nearly always in the strip, but the first guess between such twins is decided by
  familiarity. The accuracy figures in `glide-report.md` come from simulated swipes, not from people; only
  Chromium was driven.

## Content

### Six kinds of prompt (mutually exclusive: a prompt has one kind; a word may answer many prompts)

| Kind | Held constant | Example | Source |
|---|---|---|---|
| `syn` | one referent, many words | Name a word for water · Name a name of Viṣṇu | kośa catalogue |
| `kind` | one class, many things | Name a bird · Name a part of the body | kośa catalogue |
| `lore` | one world, many named individuals | Name a character of the Rāmāyaṇa | kośa catalogue |
| `shape` | one word shape, any meaning | Name a word ending in -कः | kośa catalogue |
| `verb` | one kind of action, many verbs | Name a verb of motion (he/she form) | kośa catalogue |
| grammar | one grammatical slot, many forms | Name any instrumental form | platform packs, as in version 1 |

The five open kinds are **data**: `content.ts` reads `id`, `kind`, `title`, `chip`, `label`, `daily`, `members`
and `jewels` from `kosha/catalog.json`. Adding a prompt there needs no code change. Version 1's `cat`, `adi`,
`aksharas` and `sankhya` families are retired with everything only they used.

The grammar pack keeps eight version 1 families (`linga`, `vibhakti`, `shabda`, `lakara`, `dhatu`, `krt`,
`upasarga`, `samasa`) with their banks, ranking and level gates unchanged. Their titles are now one sentence
("Name any instrumental form", chip तृतीया) and the old instruction and small print sit behind the card's "?".
The grammar pack is offered from level 2 and is never in the daily.

### Pack files (owned by the data build; never edited by hand)

`kosha/pack.json`: `{ version: 1, built, words: [[nominative, stem, gender, frequency]], refs: [string], glosses: [string] }`.
`kosha/catalog.json`: `[{ id, kind, title, chip|null, label?, gloss, daily, members: [[word, rarity, ref, gloss|-1, headId|null]], jewels: [word] }]`.
`kosha.ts` imports both as lazy chunks, checks every row for shape, and keeps them as they are. As built on
2026-12-16 (second build of that day): 154 prompts (syn 74, kind 42, lore 15, shape 16, verb 7), 19,752 words, 31,480 memberships, a `label` on every prompt.

### Tiers

| Tier | Points | Open prompts (n = answers that are not jewels) |
|---|---|---|
| फेनः foam | 10 | the first clamp(round(2 + n / 80), 3, 8) by rarity |
| शुक्तिः shell | 15 | the next clamp(round(n / 60), 2, 8) |
| मत्स्यः fish | 30 | the next clamp(round(n × 0.10), 4, 40) |
| प्रवालः coral | 60 | the next 35 % of what remains |
| मुक्ता pearl | 85 | the rest |
| रत्नम् jewel | 100 | the catalogue's `jewels` (the rarest word if it gives none) |

Ties in rarity keep the catalogue's order. A bank under 30 scales the first three sizes by n / 30, and every
tier that can have an answer has one, the easy tiers first. Grammar prompts keep version 1's `rankAndTier`
(fractions 14 / 24 / 52 / 80 % and about 1.2 % jewels, cuts moved to score classes).

### Game-local Sanskrit (not from a pack; listed in `REVIEW.md`)

| String | Use | Source |
|---|---|---|
| शब्दसागरः | title | MW s.v. *śabda-sāgara*; title of Jīvānanda Vidyāsāgara's lexicon (1900) |
| फेनः, शुक्तिः, प्रवालः, मुक्ता | tier names | Monier-Williams / Apte headwords; Amarakośa 2.9.93 for प्रवाल |
| मत्स्यः, रत्नम्, समुद्रः | tier names, the first zone | vocab pack |
| अतलम्, वितलम्, सुतलम्, तलातलम्, महातलम्, रसातलम्, पातालम् | depth zones | Bhāgavata Purāṇa 5.24.7 |
| क्त्वा, तुमुन्, क्त | names of the three kṛt suffixes | Aṣṭādhyāyī 3.4.21, 3.3.10, 3.2.102 |

Titles, chips and labels of the open prompts are catalogue data. Every other Sanskrit string on screen is read
from the packs or `@sdk`.

## Modes, levels, scoring

### One daily for everyone

The daily's seven prompts depend on the date's seed only, never on the level. The level sets the clock and the hints.

| Level | Clock per prompt | Hints per dive |
|---|---|---|
| 1 | 60 s | 3 |
| 2 | 45 s | 2 |
| 3 | 35 s | 1 |
| 4 | 30 s | 1 |
| 5 | 25 s | 0 |

The mix: an opening `kind` prompt with a large bank and an easy head (at least 8 first-year words where a
`kind` prompt has that many), then 2 `syn`, 1 `kind`, 1 `lore`, 1 `shape` and one of `verb` / `syn` / `kind`,
in shuffled order. The daily draws only prompts the catalogue marks `daily`. Rules, relaxed in this order when
a pool cannot meet them: at most one bank under 60; every prompt brings a jewel no earlier prompt has (seven
jewels stay possible, because a word scores once); no two prompts whose banks share more than half of the
smaller one (sun-words and names of the Sun); **variety** (relaxed first): no prompt of the previous
`RECENT_DAYS` = 6 dailies; and, relaxed last, at most `MAX_HARD_DAILY` = 2 prompts with no
member under rarity 100 (decision D6: a first-year learner can answer at least five of the seven). Over 1,000
seeds on the 169-prompt pack of 16 Dec 05:42: 0 dives over the cap, 0 that differ by level (2 hard prompts in
83 % of dives, 1 in 15 %, 0 in 1 %).

**Variety, exactly and cheaply.** The previous six dailies are drawn again, in order, from the last anchor day
(every `ANCHOR_DAYS` = 14 days counted from the manifest's `firstDay`; the six days before an anchor count as
drawn without exclusion): `dailyHistorySteps(seeds, before)` in `logic.ts`, at most 20 draws, one per slice,
fed with the shell's `dailySeed` of those dates by `Game.tsx` (logic stays pure). Over 150 days (from 15 Dec):
30-day windows hold 115–130 distinct prompts (median 120; without the rule 104–116, median 111), and 6 % of
prompts repeat one of the previous six days — almost all at anchor boundaries; inside a period a repeat happens
only when no free prompt of the needed kind satisfies the other daily rules (twice in 150 days, both
lore:ramayana-character, because few lore prompts have a first-year word). A daily begun before this rule is still
restored: `restoreDaily` falls back to the dive as drawn without the exclusion.

### Packs (endless and practice)

Mixed · Synonyms · Kinds · Epics · Shapes · Verbs · Grammar. A pack of one kind is offered when the catalogue
has at least `MIN_PACK` = 5 prompts of it; when it has fewer than seven (Verbs has six after D3), the dive takes
all of them and is topped up to seven from the whole open catalogue under the same rules. Grammar from level 2.
Mixed is the daily's recipe over every open prompt. Endless has the level's clock; practice has none.

### Stars

Three stars and two stars by points, per level; one star for four accepted answers or 60 points (level 1: two
answers or 20 points, because of the prompts a beginner must pass).

| Level | 2★ | 3★ |
|---|---|---|
| 1 | 75 | 90 |
| 2 | 125 | 210 |
| 3 | 160 | 250 |
| 4 | 160 | 250 |
| 5 | 160 | 255 |

Set with bots on daily seeds (`.e2e/v2-bots.ts`; level 1 also `.e2e/cr4-bots.ts`, 400 seeds). Levels 2–5
unchanged and in brief (foam-only 1★ in every dive; random known word 2★ or more in 76–80 %; rarest of three 3★
in 61–64 %; jewel 700). **Level 1 is 75 / 90** (round 4, owner's brief: foam-only must be 1★): the foam-only bot
scores at most 70 (in 7 % of dailies, when no prompt is hard), so 2★ at 75 keeps it at 1★ in 100 %. The cost:
the random-known-word bot has a median of 70 and reaches 2★ in 34 % of level-1 dailies (rarest of three: 2★+ in
66 %, 3★ in 39 %). No line satisfies both "foam-only 1★" and "random median 2★" at level 1 on this pack: a
first-year learner's random word is mostly a foam or shell word. More first-year heads in the catalogue would
separate them. Re-run the bots whenever the pack changes.

### Persistence and share

The daily is stored as an event log (`v: 2`) and replayed through the rules on reload; a version 1 record is
ignored, never replayed. Today's dive is one record (`daily`) whatever the level, resumed at the level it was
begun at. The share card is the seven emoji with no level suffix; its number is the title screen's: both count
from the manifest's `firstDay` (2026-12-15 = Dive #1) through `dailyNumber` in `@sdk`. A finished daily reopens
as a read-only log whose **Back** goes to the title screen (it used to leave the game).

### Standalone site (single-game build)

`SAMSKURU_GAME=shabda-sagara node tools/vercel-build.mjs` writes `dist/` as the game's own site: it opens on
the title screen, the tab title and the installed app's name are "शब्दसागरः · Śabdasāgaraḥ" (web manifest
`name`, `short_name`, `description` rewritten), the bar has no ✕ (nothing to go back to), the share link is the
site's own address, and the shell's result screen says **Back** (it restarts the game) instead of "Back to games".
In the Samskuru app nothing of this changes except that ✕ on the title screen leaves without asking and the
help sheet does not open by itself (both from the manifest's `titleScreen`). Platform edits are listed in
`PLATFORM-BUG-from-shabda-sagara-qa.md` (§6).

## UX notes

- The title screen renders before the word lists arrive. Dive pressed early goes in when they are there. If
  they cannot be had (a chunk that does not arrive, a pack that fails `installKosha`'s checks, or a dive that
  cannot be set up from it), the title screen says "The word lists did not load." with a **Reload** button, Dive is
  off and dimmed, and the error goes to the console; a daily that was being resumed shows the same screen, never
  an empty sea or the crash screen. Reload resumes the stored dive once the lists can be had.
- **Words shown unasked** (decision of round 3, after the Sanskrit reviews): the dive log's per-tier samples and
  the result list's example for a missed prompt are taught words only (rarity under 300); the jewel tier shows the
  prompt's jewel only. A kośa-only (tail) word is shown only when the player typed it. Hints already point only at
  taught words. The swipe strip offers only words that some prompt holds (a pack row the data build withdrew from
  every prompt is never offered); tail words stay in its dictionary, so a rare answer can still be swiped.
- **A prompt without a gloss** (`gloss: -1` in the catalogue) is accepted: its members without a gloss of their
  own show no meaning (the hint then falls back to the platform sense behind the word, if any).
- Banks, near-miss tables and the word list are built in steps of a few milliseconds between frames while the
  title screen is idle; a caller that cannot wait finishes the same steps at once.
- The suggestion strip keeps 38 px above the keys. Worst case at 360 × 640: ⏎ ends at 622 px (`.e2e/ui2-fit.mjs`).
- Small phones (height ≤ 700 px): the title is 18 px and its chip runs on after the title's last word, so a
  two-line title, its chip and a two-line hint fit the card; a hint just shown is scrolled into view in the card.
- Phones held sideways (`orientation: landscape` and height ≤ 500 px): two columns. Play: depth, card, status and
  entry on the left, the keyboard on the right (keys 40 px high at ≤ 400 px); reveal and Next on the right.
  Title screen: a 112 px sky, Dive and the points on the left, mode, level, swipe and packs on the right.
- Arming: Next ignores input for `ARM_MS` = 900 ms after a verdict (a second tap on ⏎ lands where Next appears),
  and Start does the same after Next (a double tap on Next lands on Start). Both show `aria-disabled` meanwhile.
- Swipe tip: "Swipe across letters to type a word" with ✕, in the status slot of the first prompt answered with
  swipe typing on; gone for good once a word is entered, it is dismissed or the prompt ends (store `swipeTip`).
- The title-screen switch reads "Swipe typing" (a switch, `role="switch"`), the level "Level 2"; under Dive only
  the daily's number and the best depth (the mode is named once, in the mode switch).
- Seven packs are one row that scrolls sideways, with the picked pack brought into view.
- Help sheet (the shell's, opened by **?**): description and three steps, 27 words, no level or mode pills.
- Contrast: the refusal text and "Pass?" in the dark theme 7.4:1 (was 3.1); the placeholder 4.2 light / 5.2 dark
  (was 2.5 / 3.3). The dive log's Share / Finish bar has its own backing.
- Motion: the sky, sun, clouds and waves stop once the dive has begun (11 running animations while answering, none
  off screen; was 19 with 9 on the sky). Under a shell sheet everything pauses except the title screen's one-shot
  entrance, so the title is never left at its empty first frame.

## Performance (version 2.2, code round 4; measurements in `/home/claude/notes/code-round4.md`)

- **Two chunks.** The title screen's chunk (`Game.tsx` with `light.ts`, `Home`, `Scene`, the keyboard, `kosha.ts`)
  carries no platform pack: 59 KB raw. The rules and banks (`engine.ts` → `logic`, `content`, `match`, with
  dhatu, vocab, sentences, sandhi, shabda, subhashita, samasa) load with `import()` next to the two word-list
  files, after the title is up. `light.ts` holds tiers, worlds, the dive's constants and the pure helpers the title
  and frame need (`content.ts` and `logic.ts` re-export them; tests may import from either).
- **After the lists arrive**, set-up runs in slices of ≤ 5 ms between frames (`prepare`: prompt infos via
  `infoSteps()`, then the variety set via `dailyHistorySteps`), then the dive is set up, then the swipe index
  starts building (`prebuildGlide`) — ready before the first prompt instead of seconds into it. The lexicon's
  vocabulary passes yield every 250 entries.
- **Typing** re-renders only the entry, the status line and the keyboard wrapper: the key grid (`Keys` in
  `GlideKeyboard.tsx`) renders once per look and reads taps in a capture handler against the current text;
  `Dive`, `PromptCard`, `Top`, `Gauge`, `Scene`, `Drift` are memoised; the hint view is computed per state.
- **Clock**: `Clock` (one per prompt) is the only part that updates ten times a second; the ring steps once a
  second with no transition; the bar's pill and the e2e snapshot are fed once a second; today's dive is saved on
  every event and on `pagehide` / hidden, not every second. `StartButton` holds the preview's three-second count.
- **Focus** on Start / Next moves after the new screen has painted (no `autoFocus` layout in the commit).
- **Dive before the lists are in**: the title stays; the button shows three waiting dots (`aria-busy`) and the
  descent starts when the dive is set up.

## Acceptance tests

What each test file must assert in version 2.1. Every file that touches a prompt starts with
`await loadKosha()`. Tests pick prompts by kind and size from the catalogue, never by a hard-coded id. Items
marked **(2.1)** are new in code round 3 and not yet covered by a unit test (the e2e items are).

**`kosha.test.ts`** (new)
1. Before `loadKosha()`, `koshaReady()` is false and `kosha()` throws; after it, both files are in memory and a second call returns at once.
2. `installKosha` rejects, with an error naming the row: a wrong `version`; a word row that is not `[string, string, gender, number]`; a duplicate id; an id that does not start with its kind; a member whose word, ref or gloss index is out of range or whose rarity is outside 0–999; a jewel that is not a word index; a `label` that is not a non-empty string.
3. The shipped files pass, and `python3 -I kosha/build/validate.py` agrees.
3a. **(2.1)** A word row whose frequency is not a non-negative integer (−1, 2.5, NaN) is rejected with an error naming the row.
3b. **(2.1)** A catalogue entry with `gloss: -1` is accepted (`prompt.gloss` is ''); any other value outside the glosses is rejected.

**`content.test.ts`**
4. `LOCAL_SANSKRIT` is exactly the documented list and every string passes `validateDeva`.
5. `FAMILIES` is the five open kinds plus the eight grammar families; no `cat`, `adi`, `aksharas`, `sankhya` prompt id exists.
6. Every catalogue entry gives a prompt with the same id, kind, title, chip and `daily`; adding an entry to a fixture catalogue yields a prompt with no code change.
7. For every open prompt: answer keys are unique; `tier` never falls along `answers`; `tierCounts` equals the counted tiers and, for the non-jewel part, `koshaTierSizes(n)`; the jewels are the catalogue's; `tail` ⇔ rarity ≥ 300; `senses` is non-empty ⇔ the member has a `headId`; every answer has a `gloss` and a `ref`; no stem equals another answer's key; no stem is owned twice; verb rows have no stems.
8. `koshaTierSizes`: the formula at n = 30, 60, 150, 1,000, 5,000; sums to n; every tier non-empty from n = 5; the first n tiers one each below 5.
9. `headProblems()` is empty for the shipped pack; a fixture member whose `headId` names nothing makes `getPrompt` throw outside production.
10. Grammar prompts: version 1's assertions for the eight kept families (banks, level floors, `MIN_BANK`, `MIN_REACHABLE`, `rankAndTier`, chips floated), plus: `grammar` is true, `daily` false, the title begins "Name ", no answer is `tail`, `ref` is `pack:<name>`.
11. `lexicon()` holds every accepted spelling of every prompt, every kośa nominative, every kośa stem of a non-verb row, the number words and the game's names; `lexiconSteps()` run to its end gives the same map as `lexicon()`, and `promptSteps(id)` the same bank as `getPrompt(id)`, also when one is interrupted by the other.
12. `filedUnder`: a word of one open prompt typed on another returns that prompt's label; never a `shape` prompt's; never `notId`; undefined for a platform-only word. `promptLabel` on the catalogue's title patterns.
13. `bankOverlap` is symmetric, 1 for a prompt with itself, 0 with a grammar prompt, and above 0.5 for a synonym set inside its class.
14. `swipeWords()` yields every kośa nominative and every platform spelling, weights within 0–250, and never depends on a prompt.
15. Sanskrit accuracy: every pack word, chip and title run passes `validateDeva`; no answer of an open prompt comes from anywhere but a pack row.
15a. **(2.1)** An open prompt's `gloss` is the catalogue's prompt gloss; grammar prompts have none. A member without a gloss of its own has `gloss === prompt.gloss`.
15b. **(2.1)** `locusOf`: "Amarakośa 2.5.1" → itself; "AK 2.6.56" → "Amarakośa 2.6.56"; "Rāmāyaṇa (corpus)" → "Rāmāyaṇa"; "Mahābhārata (corpus)" → "Mahābhārata"; "dictionary", "corpus (DCS)", "curated list", "course vocabulary", "Amarakośa" (no verse), "Śabdakalpadruma" → null.

**`match.test.ts`**
16. Version 1's verdict tests, on banks taken from the catalogue: exact, stem, visarga-h, malformed, elsewhere, ending, near, unknown; the slip table and budgets.
17. A tail word's stem is accepted like its nominative (`via: 'stem'`).
18. A kośa word of another prompt is `elsewhere`, never `unknown`, and a slip of a word whose misspelling is itself a kośa word is not suggested.
19. Head preference: one taught word and one or more tail words equally close → the taught word is suggested; two taught words → `near`; a tail word strictly closer → `near`; a lone tail word → suggested. A jewel-tier tail word is never suggested when a taught word is as close.
20. `answerByKey` returns the answer for its own key and null for a stem.
21. `check()` p95 under 5 ms on the largest bank over 4,000 mixed inputs; `warmSteps(ids)` run to its end leaves verdicts identical to a cold `check`.

**`logic.test.ts`**
22. `pickPrompts(seed, level, 'all', true)` is the same for levels 1–5 over ≥ 200 seeds; seven distinct ids; the first is a `kind` prompt; counts per kind are 2–3 `syn`, 2–3 `kind`, 1 `lore`, 1 `shape`, 0–1 `verb`; only `daily` prompts; at most one bank under 60; no pair with `bankOverlap` above 0.5; a jewel bot scores 700 on every seed.
22a. **(2.1, D6)** Over ≥ 1,000 seeds no daily holds more than `MAX_HARD_DAILY` (2) prompts whose `easy` is 0.
23. Packs: `packsFor(1)` has no `grammar`; `packsFor(2)` has it; `grammar` gives only grammar families and respects `minLevel`; an unoffered pack falls back to `all`.
23a. **(2.1, D9)** A pack of one kind is offered iff the catalogue has ≥ `MIN_PACK` (5) prompts of it; its dive holds every prompt of that kind when there are fewer than seven, is topped up to seven distinct open prompts, and holds only that kind when there are seven or more.
24. Hints point only at answers with rarity under 300; `canHint` is false when none is left or no hints remain; `hintView` shows the answer's `gloss`.
25. `toResult`: mastery events only for answers with `senses` (a `headId`), none for a tail word, `correct: false` for a corrected spelling; review notes use the prompt's `label` (an unanswered prompt: "<label> · missed", with a taught word or else the jewel as its example, never a tail word); a review `en` is empty when the answer's gloss is the prompt's own; `share` is seven emoji with no level suffix.
25a. **(2.1, round 3)** `logRows(...).samples`: over ≥ 300 dives no sample outside tier 5 is a tail word; tier 5 holds at most the prompt's first jewel; a tier whose answers are all tails has an empty sample list (its count is still given).
25b. **(2.1)** `hintView` stage 1 shows the answer's gloss, or its first sense's gloss when the answer has none.
25c. **(2.1)** `swipeWords()` yields no pack word that no catalogue member holds.
26. Stars: the bot table of this document holds within a tolerance (foam-only 1★ in every dive at every level; at levels 2–5 random known word median 2★ and rarest of three 3★ in 40–70 % of dives; at level 1 random known word 2★ or more in ≥ 25 % and rarest of three in ≥ 50 %; jewel bot 700 and 3★).
27. Daily persistence: save, restore and replay as in version 1; a record with `v: 1` restores to null; `idle()` needs no pack.
28. Simulation: full sessions for levels 1–5 over ≥ 25 seeds in each mode and pack (win, lose, pass, timeout, suggestion taken).
29. `probe(state, typable)` returns a jewel, a foam word, a `tailWord` that is a non-jewel tail answer, an `elsewhere` word that is not an answer, and a typo that earns a suggestion.

**`glide.test.ts`** (owned by the swipe engineer) — unchanged; its dictionary fixture should be regenerated from `swipeWords()`.

**`e2e.spec.ts`** (done; 21 tests)
30. Daily: seven jewels on the akṣara keyboard reach the log, 700 points, 3 stars, a seven-emoji share with no suffix; the first prompt is a `kind` prompt; every card is one sentence beginning "Name"; the dive log's share text carries the title screen's dive number (one number).
31. Refusals cost nothing: unknown; known elsewhere ("Filed under …" or "Not on this card."); reuse; a slip earns a question and a yes scores one tier lower; hint in two stages; pass in two taps; the jewel is shown only on request.
32. Time up submits the entry; an empty entry scores nothing.
33. A reload resumes the prompt and its clock; a finished dive is read-only, its Back goes to the title screen, and Dive there shows the log again.
34. Two sessions get the same seven ids; level 1 and level 5 get the same seven ids, with 60 s / 25 s clocks and 3 / 0 hints.
35. A kośa word is accepted and the reveal shows the kośa mark, then a locus only if there is one, never "dictionary"/"corpus"; the reveal does not print the prompt's own gloss; a well-known word has no such line.
36. Practice offers seven packs, has no clock, and the grammar pack gives only grammar prompts; level 1 has no grammar pack; the synonyms pack gives seven `syn` prompts.
37. Physical keyboard, IAST script, title-screen links, and the 360 × 640 fit, as in version 1.
38. A word swiped with real touch events lands in the entry, the strip marks it, ⏎ is still on screen; with Swipe off a path types nothing, taps still type, and the choice survives a reload.
39. First visit in the app (no `e2e`): the title screen with Dive drawn (opacity 1), no help sheet; ✕ on the title screen leaves without "Leave this game?".
40. Single-game build (`window.__SAMSKURU_GAME__` set, storage empty): title screen, no help sheet, no ✕, **?** present.
41. 640 × 360 and 844 × 390: Dive, a mode link, the level step and the swipe switch on screen; while answering the card, entry, hint, pass, a key of each of the five rows, ⌫ and ⏎ on screen; the reveal and Next on screen; no sideways scroll.
42. 360 × 640: on a prompt whose title wraps to two lines, a hint (both stages) lies wholly inside the card and the title is still in view.
43. A forced tap on Next and an Enter right after a verdict leave the reveal up; a forced tap on Start right after Next leaves the preview up; both work once armed.
44. The swipe tip shows on the first prompt, takes no height (⏎ ≤ 640 at 360 × 640), goes when a word is typed, does not come back after clearing or a reload.
45. Word-list chunks aborted on a reload in the middle of a daily: the title screen with "did not load", a Reload button, Dive disabled, no crash screen; with the chunks back, Reload resumes the daily at its second prompt.
46. **(2.2)** Rules and word-list chunks held back: Dive tapped → the title stays, the button is `aria-busy` with the waiting dots; released → the preview.

**Logic additions (2.2), for `logic.test.ts`** — 22b. `pickPrompts(..., true, avoid)` never returns an id in `avoid` when the pool allows (relaxation order: avoid first, then small bank, jewel, overlap, hard cap); without `avoid` the result is unchanged. 22c. `dailyHistorySteps(seeds, before)` run to its end equals `dailyHistory`; its result is the union of the last `RECENT_DAYS` draws; deterministic. 22d. Over 150 consecutive days drawn as `Game.tsx` draws them (anchor every `ANCHOR_DAYS` from `firstDay`), every 30-day window holds ≥ 110 distinct prompts. 22e. `restoreDaily(raw, …, avoid)` restores a dive saved without the exclusion. 15c. `infoSteps()` run to its end makes `koshaInfos()`/`grammarInfos()` equal to a cold call.

**Platform (`src/sdk/share.test.ts`, owned by the platform; recommended)** — `dailyNumber` counts from `firstDay` when given (#1 on that day, never below 1) and equals `puzzleNumber` without it; `shareText` ends with the app link unless `standaloneGame()` names the game, then with the page's own address; `validateManifest` rejects a `firstDay` that is not YYYY-MM-DD.

## Out of scope / later

- An online judge, or any model deciding whether a word fits.
- A review queue for unknown words (needs a backend and a privacy note).
- Adjectives, indeclinables and plural-only words in the kośa pack.
- The phone's own keyboard as an input option (evaluated in `glide-report.md` §10; not built).
- Player-frequency rarity; an archive of past dives.

## Open questions

1. **Licences** (above): a data licence for the Amarakośa net, and whether the project will ever be commercial.
2. **Level 1.** 53 of the 165 daily-marked prompts have no first-year word (pack of 16 Dec 07:19). D6 caps them at
   two per daily, so a beginner passes at most two of seven; the cap bound in 83 % of dives on the 05:42 pack.
   More first-year heads in the catalogue would let the rule relax.
3. **Human review** of the kośa pack: the head of each prompt, the hand-keyed lore lists, the jewels.
4. **Standalone after a finished daily:** the result screen's Back restarts the game, which opens today's
   read-only log (its Back then goes to the title screen). Opening a finished daily on the title screen instead
   would change the reload behaviour that e2e item 33 pins.
