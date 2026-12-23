# शब्दसागरः · Śabdasāgaraḥ — Ocean of Words

| | |
|---|---|
| **Id** | `shabda-sagara` (permanent; folder name) |
| **Status** | built v2.7.4 (beta: the kośa pack and the game-local Sanskrit are not signed by a human reviewer) |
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
in `/home/claude/notes/code-round3.md`. The word pack is described in `kosha/README.md`. Version 2.3 (v3 spec,
16 Dec, part B: `/home/claude/notes/v3-cards-spec.md`) adds **filter cards** and a **daily plan** that keeps every card
as far from its last showing as the pool allows; the figures are in `/home/claude/notes/filters-report.md`.
Version 2.4 (17 Dec) adds typing in English letters with the device's own keyboard ("Typing in English"), the
Amarakośa's adjectives, and ten new cards ("Adjectives and more verbs"). Version 2.5 (17 Dec, evening; owner's test
on a phone) makes English letters the default, moves the choice to a सं | En switch on the play screen, takes the
field out of the reveal (it was dead there, and the phone kept the page scrolled up so the next prompt hid under the
top edge), turns swipe typing on for good, and adds a drawn swipe helper. Version 2.6 (18 Dec; the owner found the
-त्वम् card refusing real words) gives the spelling cards the dictionary standard (`kosha/README.md` → The spelling cards):
a shape card takes every verified word of its shape, adjectives too, and the one-dictionary words that pass a second
check; the -त्वम् and -ता cards are retired, because Pāṇini 5.1.119 makes those abstract nouns of any noun or adjective
and no list can hold them. Version 2.6.1 (18 Dec, evening) downloads the word lists stored by column ("Pack files"
below): 150 KB less on a first visit and no ~190 ms code-cache task on a return visit (performance review r13 P1).
Version 2.7 (18 Dec, night; owner: "the sahasra naama of common gods", every name to count) puts the names of three
sahasranāmas on their god's card ("Names from the hymns" below), adds a card for Lalitā and a card of the course's
school words, and ships three Amarakośa synonym cards that the round-8 floors had held back. Version 2.7.2 (19 Dec; owner: "switch to x2") doubles depth: 200 yojanas a point, so the lower worlds are reached
("Core loop" below). Version 2.7.1 (19 Dec;
owner: "It's ok to do karna") ships the Karṇa card ("Names from the texts" below) and writes इन्द्र, यम, अर्जुन and
बुद्ध in Devanagari on their cards' titles, as every other name card already was. Version 2.7.3 (23 Dec; the owner's
अजा, refused on the goat card) reads Monier-Williams senses the first-sense route missed: a later headword of the same
word, a she-/he-/female/male/young head noun, and an entry that is only "id." ("Senses from later Monier-Williams entries" below). Version 2.7.4 (23 Dec, owner: "Yes") links the Amarakośa sets of a
young, old, female or other kind of an animal to its card (same section).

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
   - Hint (a word's skeleton, typed into the entry, then more of it: see Hints) and pass (two taps) are on the status row.
4. **Reveal.** Tier, word, points, and the diver sinks by 200 yojanas per point (100 until 2.7.2). The word's meaning is printed
   only when it is the word's own (a member whose gloss is the prompt's own gloss is printed alone). A kośa-only
   word carries a small "kośa" mark, followed by its source only when a reader can look it up: a numbered locus
   ("Amarakośa 2.5.1") or the epic it is attested in ("Rāmāyaṇa"); "dictionary", "corpus (DCS)", "curated list"
   and "course vocabulary" are never shown (`locusOf` in `content.ts`). No tier remarks ("Everyone knows this one.").
5. **Dive log.** Depth, world, the seven rows, each prompt's jewel on request, share, finish.

A word scores once per dive. The seven worlds below the sea are 10,000 yojanas apart (Bhāgavata Purāṇa 5.24.7);
a point is 200 yojanas, so a jewel is two worlds and 350 points reach Pātāla. Until 2.7.2 a point was 100 yojanas
and Pātāla took seven jewels: in 300 simulated dailies a learner who knows the course words and picks the rarest of
three ended in the second world on 74 % of dives and never below the third, and a scholar picking the rarest of five
from every accepted word never reached Pātāla. At 200 that learner ends in the third world 10 %, the fourth 34 %,
the fifth 39 %, the sixth 15 % and Pātāla 2 % of the time (owner, 19 Dec: "switch to x2"). Points, stars and the
shared score did not change; the gauge and the scene's sea floor are Pātāla, and a deeper dive stays there.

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

### Typing in English (the device's keyboard; owner request, 17 Dec)

English letters are the default (owner, 17 Dec, evening): a text field that uses the phone's own keyboard. The
field turns off autocorrect, autocapitalisation and spell-check, and a row of up to five Devanagari candidate chips
sits above it. The akṣara keyboard is one tap away: the **सं | En** switch in the play screen's bar, beside 💡 and
⏭ (two pressed-state buttons in a group named "Keyboard"; a screen reader hears "Sanskrit keyboard" and "English
letters"). The choice is kept in the store as `roman` (a player who never chose gets English). Switching keeps the
entry; to En the field takes the focus inside the tap, so a phone raises its keyboard. The title screen has no
switches.

**Layout.** The entry, the chips and the field sit right under the prompt card, with the sea below them. A phone
keyboard laid over the bottom of the page therefore never hides the prompt. In landscape the field takes the
right-hand column.

**Typing.** The player types a word the way they would text it (`krishna`, `sita`, `gyaan`, `arjun`).
- The best candidate goes into the entry as it is typed, and a chip changes the choice.
- Enter (the keyboard's Go key) sends the word, and during a preview it starts the prompt.
- The field is on screen for a preview and an answer only. A reveal has none: the phone's keyboard goes down and
  the result is seen whole (owner's test, 17 Dec: the field was dead in the reveal, and the phone scrolled the page
  to reach it at the bottom and left it scrolled, so the next prompt sat under the top edge). Next brings the field
  back with the focus inside the tap, so the keyboard comes up again; Start does the same (on iOS the first
  prompt, which comes up after the descent, opens no keyboard without a tap).
- While the field has the focus, a page the phone left scrolled goes back to the top whenever the field would be
  in view there (`useFieldInView`, on the visual viewport's resize and scroll and on each new screen).
- Letters typed during a preview start the clock and are kept.
- On a desktop, a letter or ⌫ typed with the focus elsewhere goes to the field.
- Tapping the entry puts the focus back in the field.

**When the field empties or changes.**
- After an accepted word, ✕, a pass or a new prompt, the field is emptied.
- A hint's letters go into the field as their typed spelling (गण → `gana`), so the next letter carries on from
  them.
- The game never writes over letters the player has just typed. It checks the entry it holds, not the last
  rendered one, before rewriting the field.
- Chips are out of the Tab order: Alt+←/→ in the field changes the choice, so Enter never lands on a chip.

**The engine.** The candidates come from the shared engine in `@sanskrit` (`roman.ts`, see
`src/sanskrit/ROMAN.md`). It is modelled on Google Input Tools' Sanskrit, measured on 898 inputs, and works in two
layers: rules (`ri` gives ṛ, a final `h` gives a visarga, `n` before a stop takes that stop's nasal), and this
game's dictionary.
- The dictionary is every kośa word plus the platform's word forms, with bare stems and roots left out because no
  prompt asks for them (`romanWords()` in `content.ts`).
- It is built 32 words at a time between frames from the first preview with English letters on (not on the title
  screen: there it dropped frames and held 13 MB before any dive; performance review v2.5). The swipe index is
  built at load only for a player whose stored keyboard is सं; otherwise the akṣara keyboard builds it the first
  time it is shown, and taps work meanwhile.
- Only dictionary words are answers here, so the game raises the cost of a reading from the rules alone
  (`ROMAN_RULE_COST` = 3). A loosely typed word (`dhumakethuh`) still beats a made-up spelling.
- The candidates are adapted through the akṣara keyboard's rules, so the entry never holds a sign it could not
  type (avagraha, ॐ).

**Measured.**
- On the 898 fixture inputs, the meant answer is the first candidate for 888 and in the first three for all of
  them (v2.6 took out the 6 inputs of words only the retired -त्वम् and -ता cards held).
- Typed without the visarga (`rama` for रामः), it comes first for 397 of 423.
- On 185 casual spellings from the Sanskrit review, it comes first for 166.

The phone keyboard's own swipe typing gives English words, so nothing is built for it. The Devanagari swipe
keyboard is one switch away.

### Glide (swipe) typing

- **Input (v4, 16 Dec: swipes add).** A finger or mouse drawn over keys types them. A swipe *adds* to the entry;
  it never clears or replaces it, so a word can be built a piece at a time (swipe रा, then मा, then यणम्), and
  taps and swipes mix freely (tap ग, swipe च्छति). On an empty entry one swipe still gives a whole word, as
  before. A press that never leaves its key is a tap and types that key, exactly as before; Roman typing on a
  physical keyboard is unchanged.
- **Decoding in context.** The candidates of a swipe are the key runs that, typed after the entry, give a
  dictionary word or the beginning of one (a prefix tree of the dictionary, searched from the entry). They are
  scored by how well the path fits their keys (location and shape, as before) and the word's familiarity; a
  candidate that only *begins* a word costs 1 more (3 more past three akṣaras), so a whole word wins whenever the
  path fits it about as well. Akṣara boundaries inside a cluster are typed as the keyboard types them: after a
  consonant + virāma (पुस्) a swipe may go on with a consonant (a conjunct: पुस्तकम्) or a vowel, which replaces
  the virāma with its sign (राम् + आय → रामाय); after an anusvāra a stop finds the words the dictionary spells
  with that stop's nasal (सं + कल्पः → संकल्पः, the same spelling as सङ्कल्पः for the matcher).
- **A swipe that cannot continue the entry (v4.1, after the UX review)** is never glued on and never dropped
  (`readSwipe`). The path is also read as a fresh word: (a) if that word begins with the entry and fits better
  than any continuation, the player re-traced the whole word (after a hint typed वि, or after tapping letters):
  it goes in (वि + वित्तम् → वित्तम्); (b) if nothing continues the entry, or a whole new word fits far better
  (by 4 in cost) than the best continuation, then when the entry is itself a whole word and the path is a whole
  word, the player is trying again and the new word **replaces** it (रामः, then सीता → सीता; ⌫ → रामः); otherwise
  the entry is kept and the new words are **offered** in the strip, marked ↺ (a tap replaces, ⌫ restores).
  Chosen because "a swipe never clears my building" must hold for pieces, while after a finished word nothing can
  be built any more and a phone keyboard's retry habit applies; ⌫ always undoes it. In the re-read cases the
  strip keeps the best piece reading in its last place (क + कु → कु, ककु offered). Measured (synthetic, clean /
  low / moderate): pieces still read as pieces 99.6–100 %; a word after a word 97–99 / 97–98 / 94–98 %; the whole
  word after its first akṣara 97.5–99 / 96.6–98 / 93–96 %.
- **A swipe that matches nothing** turns the trail red and says "no word on that path" in the strip for 1.6 s.
- **Slide to a neighbour.** Press a key, slide to a neighbouring key (same row, row above or below, diagonal;
  under 2.5 key widths of path), release: the key under the finger is typed, as a phone keyboard does — not two
  letters (म→य types य). Unless the slide reads as a whole word within 0.5 of the path (धन, सम + यः), which it then
  is; 13 dictionary words have such a path. Whole-word swipes of three keys or more are never slides.
- **Strip and ⌫.** The strip above the keys shows up to three readings of the *last* swipe, each as the whole
  entry it would make; a beginning of a word ends in "…" (पुस्तकाभ्…). When the buttons do not fit (IAST, narrow
  screens), the keyboard measures and shortens them: first the beginning all candidates share is left out but
  for one akṣara (…stakam | …stakaḥ), then only the last akṣaras, down to one (…kam | …kaḥ | …kābh…); labels never
  become identical; the button's aria-label is the whole word. The best is already in the entry; tapping another
  swaps only what that swipe did. ⌫ straight after a swipe takes back everything the swipe did (as a phone
  keyboard takes back a swiped word); after any other key, or a second ⌫, it removes one sign. Chosen over "one
  akṣara" because a swipe is one action and a wrong piece is wanted gone whole.
- **Refused word or open question.** While the entry shows a refused word or "Did you mean …?", a swipe starts a
  new word (as any key does): the game passes `swipeBase=""`.
- **Quick swipes.** A swipe that ends where it began (आ-च-आ), made right after another, is never taken for a tap
  whose click went missing (the Chromium tap repair no longer clicks after a swipe).
- **Dictionary.** One list for every prompt: all kośa words (weight = a quarter of the word's lowest rarity in
  any prompt) and all platform spellings (weight = their rank in the lexicon). The keyboard cannot see the
  current prompt, so the strip cannot give answers away; beginnings are beginnings of dictionary words, never
  of a prompt's answers.
- **Thresholds** (key units = the median letter-key width): less than 0.4 of travel is a tap; a flick under
  60 ms that stays within 0.8 is a tap; anything starting on ⌫ or ⏎ is never a swipe; first and last key within
  0.75; a key farther than 2.0 from the whole path is on no candidate's path; a best whole word farther than
  0.70 from the path (a best beginning farther than 0.60) is offered but not inserted, farther than 1.15
  nothing is offered; a runner-up within 1.0 of the best cost marks the strip as ambiguous.
- **Always on** (owner, 17 Dec, evening: no switch). The old store key `glide` is no longer read.
- **The swipe helper.** The first time the akṣara keyboard is up on a prompt (store `swipeDemo`, once ever; a new
  key, so players who saw v4's line see the helper once too), a see-through fingertip draws जलम् over its keys
  (ज → ल → म → ्), leaving a dotted path, three passes of 2.6 s; transform and opacity only, standing still under
  reduced motion. It never takes a touch, and the first touch on the keys ends it with the tip line.
- **Known weakness.** Words one neighbouring key apart: -थः/-तः, -थाम्/-ताम्, इ/ई, ए/ऐ, final -म् against -ः.
  The right word is nearly always in the strip, but the first guess between such twins is decided by
  familiarity. A piece whose path is also the path of a whole word (शिखि against शिखा) becomes the word
  first; the piece is in the strip. The accuracy figures (`glide-report.md`, `glide-v4.md`) come from
  simulated swipes, not from people; only Chromium was driven.

## Content

### Seven kinds of prompt (mutually exclusive: a prompt has one kind; a word may answer many prompts)

| Kind | Held constant | Example | Source |
|---|---|---|---|
| `filter` | a meaning card and one spelling condition | Name a tree starting with अ · Name a word for a cloud ending in -दः | `kosha/filters.json` (below) |
| `syn` | one referent, many words | Name a word for water · Name a name of Viṣṇu | kośa catalogue |
| `kind` | one class, many things | Name a bird · Name a part of the body | kośa catalogue |
| `lore` | one world, many named individuals | Name a character of the Rāmāyaṇa | kośa catalogue |
| `shape` | one word shape, any meaning; the word is longer than the ending, prefix or cluster the title names (D4: पतिः is no answer to -पतिः, महा none to महा-). The dictionary standard (v2.6): every verified word of the shape, and one-dictionary words that pass a second check. No card for an ending that makes a word of any noun (-त्वम्, -ता: retired in v2.6) | Name a word ending in -कः | kośa catalogue |
| `verb` | one kind of action, many verbs | Name a verb of motion (he/she form) | kośa catalogue |
| grammar | one grammatical slot, many forms | Name any instrumental form | platform packs, as in version 1 |

The five open kinds are **data**: `content.ts` reads `id`, `kind`, `title`, `chip`, `label`, `daily`, `members`
and `jewels` from `kosha/catalog.json`; the filter cards come from `kosha/filters.json`. Adding a prompt to either
needs no code change. Version 1's `cat`, `adi`,
`aksharas` and `sankhya` families are retired with everything only they used.

The grammar pack keeps eight version 1 families (`linga`, `vibhakti`, `shabda`, `lakara`, `dhatu`, `krt`,
`upasarga`, `samasa`) with their banks, ranking and level gates unchanged. Their titles are now one sentence
("Name any instrumental form", chip तृतीया) and the old instruction and small print sit behind the card's "?".
The grammar pack is offered from level 2 and is never in the daily.

### Names from the texts (owner decision, 17 Dec)

A person's names may be sourced from the epics and purāṇas themselves, not only from the dictionaries:
`kosha/build/curated/epic-names.json` holds "son / daughter of X" names (पवनात्मजः, कुन्तीपुत्रः, शैलराजसुता …) found as a
whole compound in the DCS text of the Mahābhārata, Rāmāyaṇa, Harivaṃśa, the purāṇas and epic kāvya, each with the
passage read for its referent. Shared names follow the earlier rule: "son of Pāṇḍu / Kuntī" stands on every elder
Pāṇḍava's card; Bhīma's "son of the wind" names stand on the Pāṇḍava card. A Sanskrit reviewer checked every entry
(`notes/review-sa-epic-names.md`). The same source brought the Vyāsa card over its floor. Karṇa's card ships from 2.7.1
(owner decision 19 Dec): सूतपुत्रः, the epic's own name for him, which round 11 dropped under the no-caste rule, is an
answer of syn:karna and syn:epic-hero by the owner's call; सौतिः stays out (it is also the narrator Ugraśravas), as does
वृषसेनः (his son). The card's answers: कर्णः राधेयः सूतपुत्रः वसुषेणः (familiar), the dictionary's वैकर्तनः आधिरथिः आर्किः, and
the eight son-of names the round-11 review passed (सूर्यपुत्रः, सूर्यजः, राधासुतः, आदित्यतनयः …), and seven more the round-15
Sanskrit review found for him on disk (अङ्गराजः, अङ्गाधिपः, राधातनयः, अर्कपुत्रः from MW; अङ्गेश्वरः, अङ्गपतिः, सूर्यनन्दनः from the DCS
text). Its jewel is राधातनयः: रवितनयः, the build's first choice, is Saturn and Yama in MW. कर्णः answers it from MW's
"N. of a king of Aṅga" (curated/recall-accept.json), not as the course word, which is the ear.

### Senses from later Monier-Williams entries (round 16, 23 Dec)

The owner typed अजा on "Name a word for a goat or a sheep" and it was refused ("filed under Mammals"). The synonym cards'
MW route read only a word's first MW row and wanted it to be just "a <noun>". अजा's first row is "N. of Prakṛti"; the
she-goat is a separate headword (L2101). Since 2.7.3 the build (`05_catalog.py`, round 16) also reads three more things, on
the synonym cards that already ship (a card the floors hold back stays held):

- **A later headword of the same word**, with its own gender (MW H1–H4 entries, not a further sense or a gender form of the
  entry above): अजा "f. a she-goat", महिषी "a female buffalo", वडबा "a mare".
- **A head noun with a sex or age word**: she-/he-, female, male, young (छागा "a she-goat", हंसी, भुजगी, गजी). "A small
  river" is not a river, so कुल्या stays off syn:river.
- **An entry that is only "id."**, read as the entry printed just before it when that is the same word in another gender
  (छागी "id." after छागा "a she-goat").

A sense given only by lexicographers (L.) or only by the Nighaṇṭu does not count. A word only these readings bring is an
answer, never the card's jewel. A later headword's sense is a deep answer (rarity 650 or more), because the corpus count
belongs to the word's first headword. These readings add 165 answers to 65 synonym cards, and through the feeds 71 more on
15 class cards and 11 on 6 spelling cards. A dedicated Sanskrit review read every one of the 187 the rule first found against MW on disk; it dropped 22
(`kosha/build/overrides.json`, "Sanskrit review r16"): unattested nominatives (भियाः, व्युषितम्, गन्तुः), the wrong gender
(व्योमा; the sky is the neuter व्योम), another word's case form (रामम्, अम्बया, रायः), senses only one doubtful text or
Wilson gives, and the teen rule (नवकालिका, मध्या, दूती, कीटयोनिः, स्त्रीबुद्धिः). The review is
`/home/claude/reviews/review-r16-sanskrit.json`.

**Linked Amarakośa sets (round 17, 2.7.4).** Amarakośa lists a young elephant, kinds of horse, kinds of cow and bull, the
she-goat and the female frog as sets of their own, and the animal cards did not draw on them. `prompts.py` (`R17_HEADS`) now
links 19 such sets to five cards. Sets about an animal's parts, cries, herds, keepers or named individuals (ऐरावत, the
quarter-elephants' mates) stay off; so do kinds of fish (a species is not "a word for a fish"). 28 words came in; the round-17
Sanskrit review (`/home/claude/reviews/review-r17-sanskrit.json`) dropped 4: सितः and जवाधिकः (adjectives the Amarakośa line
uses to explain कर्कः and जवनः), कुलीनः (ordinarily "well-born", and a caste term), वन्ध्या (ordinarily a barren woman; वशा
already stands for the barren cow). 24 stay, on syn:cow-or-bull (12), syn:horse (9), syn:fish-or-frog (2) and syn:elephant (1).
कर्कः stays: MW cites "a white horse" from the Mahābhārata (MBh 7.107), though most learners know it as Cancer. Like the MW
entry senses, a word only a linked set brings is never a jewel. अजा and छागी now come by the Amarakośa route as well, so अजा
scores as an ordinary answer (408).

### Names from the hymns (round 14, owner decision 18 Dec: "every name" of a sahasranāma counts)

A god's card also takes the names its sahasranāma gives it, every name, everyday words too (अनिलः, अन्नम् on Viṣṇu's):
`kosha/build/curated/sahasra-names.json`, written by `kosha/build/sahasra/make.py` from three sources, each name with its
locus (the reveal shows it: महाभारतम् 13.135).

- **Viṣṇusahasranāma** (Mahābhārata 13.135) and **Lalitāsahasranāma** (Brahmāṇḍapurāṇa): two documents of
  sanskritdocuments.org for each, typed apart, the stotra and the nāmāvalī. A name is kept only where the nāmāvalī's dative,
  made a nominative by rule, stands in the stotra at its place (`sahasra/extract.js`; the lists with their SHA-256 are in
  `sahasra/`). The Viṣṇu names agree with the DCS text of the chapter, where the DCS has it, 306 of 319.
- **Śivasahasranāma** of the Mahābhārata (13.17, Taṇḍin's hymn): every nominative singular of the name list in the DCS
  text, its form rebuilt from the DCS analysis; the head of a phrase ("brahmavidāṃ varaḥ") is not a name by itself.
- Left out, with the reason in `$KOSHA_WORK/tmp/sahasra_report.json`: names over 14 akṣaras, one-akṣara words, the
  sensitive list and the hymns' own erotic, genital, intoxication and varṇa words (रतिप्रिया, विश्वयोनिः, ऊर्ध्वरेताः,
  मदघूर्णिता…, ब्राह्मणप्रियः), the reviewer's probes (शिवः, ब्रह्मा on Viṣṇu's card; विष्णुः, नन्दी on Śiva's), another god's familiar
  name (हरिः, शक्रः on Śiva's card; रुद्रः, स्कन्दः on Viṣṇu's: a player who types them has most likely mixed up the cards;
  कालः, ईश्वरः, प्रद्युम्नः stay), and the three wrong-gender forms round 13 refuses as misspellings (अक्षरः, महाभूतः, रक्षणः).
- A hymn's name is a tail answer of its card (its lexicon rarity, or 650 when it is no dictionary headword), never a
  familiar answer, a jewel of its own rule or an answer of "Name a deity" (lore:deity does not inherit it).
- **Lalitā** gets a card of her own, "Name ललिता by any of her names", in the goddesses' group (one of them in a
  week), with the familiar answers ललिता भवानी अम्बिका उमा गौरी दुर्गा शिवा अपर्णा.
- The Sanskrit review of the round (`/home/claude/reviews/review-r14-sanskrit.md`) read all 2,446 names: no wrong
  nominative; its two P0s (भगाराध्या, लिङ्गाध्यक्षः slipped past the filter's patterns) and three P1s are fixed.
- "Filed under …" names a hymn's card only for a word typed on a card of gods (`content.ts` `DEITY_CARDS`): हरिः on
  Śiva's card points to Viṣṇu's, but जगत् on the earth card does not point to Śiva's. Lalitā's familiar answers rank after
  Pārvatī's (192–199), so भवानी still points to पार्वती (UX review r14 P1-4).
- Long names (UX review r14): a word of more than eight akṣaras is set a size smaller in the entry and the reveal; the
  entry keeps room for ✕ and, when a word is wider than the box, shows its end; "Did you mean …?" takes a row of its own;
  the dive log's rows no longer widen with a long word (the word ends in "…").
- Performance review r14 (`/home/claude/reviews/review-r14-perf.md`): no P0 or P1. The first visit is 22 KB larger
  (+1.4 %); word lists are ready 0.15 s later on a cold fast-3G visit; no decode step or title slice reaches 50 ms; the
  hymn cards cost under 3 ms to build. The filter cards now install in two steps (bases, then cards). Left as P2: cutting
  each column file into two modules would take the return visit's code-cache task from about 40 to 24 ms.

Also in round 14: **kind:school-thing** ("Name a person, thing or subject at school"), the course's 56 school words;
and three Amarakośa synonym cards of round 8 (knowledge, temple, tooth) ship with a familiar list of four words
(बोधः प्रतीतिः; देवकुलम् देवायतनम्; रदनः), each as common in the corpus as the familiar words round 8 accepted (रदः 17,
देवागारम् 12). Five more were tried and stay back: umbrella, fame and rat have no fourth familiar word that common, and
medicine and near fall under 15 once their off-sense members (उपायान्तरम्, नाहुषः …) are dropped.

### Adjectives and more verbs (round 12, owner request 17 Dec: "a really deep bench of words")

The Amarakośa's adjective rows (gender *vi.*, 1,565 rows, mostly the viśeṣyanighna-varga) used to be skipped, so
that chapter was only 20% covered. They now enter the lexicon in the masculine, the citation form every adjective
answer already used (शुक्लः on "Name a word for white").

That makes eight new adjective synonym cards possible: "Name a word meaning skilled / best or excellent /
beautiful / unsteady / hard or harsh / small or thin / glad / quick". Each is built from its Amarakośa group or groups, from
MW's first-sense route, and from Śabdakalpadruma and Vācaspatyam definitions. The MW route takes only MW adjectives
whose first sense has no article, so "a fine" never answers "small".

Two new verb cards join them: shining, and staying or resting. Their platform verbs are placed
in `curated/verb-classes.json`.

Every card keeps the usual rules: a floor of 15 answers, at least 10 primary answers, and at least 4 familiar ones.
Twenty-four more candidates (near, all or whole, crooked, terrible, many, cold, new, large, old, famous, foolish,
eternal, high, alike, in bloom, kind, poor, greedy, timid, talkative, free, adorned, and the verb cards growing and making)
fall short today and are kept in `prompts.py` for when the sources grow.

Side effects on older cards:
- A few by-reading names (कुशलः or सूक्ष्मः for Śiva, पटुः as a plant) left the name cards, because the word now has
  its own Amarakośa adjective row.
- A few adjectives joined spelling cards.

`overrides.json` holds the round-12 drops, each with its reason. A Sanskrit reviewer read every new card (`kosha/build/docs/review-sa-round12.md`); its drops and three additions (रम्यः, सुरूपः, क्षुद्रः) are applied, and the making-or-doing verb card is held back (most prefixed forms of कृ change its meaning).

### Filter cards

Krillion's trick, "a broad class plus one filter" ("an animal with spots"): a meaning card (`syn`, `kind` or `lore`;
never `verb` or `shape`) crossed with one condition on how the answer is written. Its answers are exactly the base
card's members that meet the condition, with the same rarity, source, gloss and `headId`: a filter card adds no fact
and no word. Two conditions, compared on the nominative:

- **starts** — the first letter as a learner reads it: each vowel on its own (अ is not आ), a consonant by its first
  letter, but क्ष, त्र, ज्ञ and श्र are letters of their own (क्षमा starts with क्ष, not क). "Name a tree starting with अ".
- **ends** — a final member of a compound or a common suffix from a curated list (-पतिः -नाथः -धरः -करः -निधिः
  -जम् -ईशः -अरिः …; `05b_filters.py`); the word must be longer than the ending (वाचस्पतिः ends in -पतिः, पतिः
  alone does not), and what comes before the ending must be a real stem (review v3 P0-1 / P1-50): a word of the pack
  or of the verified lexicon of two akṣaras or more (a few one-akṣara first members such as भू-, गो-, श्री-, वाच्- are
  listed), with the junction undone (-ओ- → -अस्, a voiced final → its voiceless, a dropped nasal before -गः/-जः…). So
  मोदः, शब्दः, गजः, महाराजः and व्योमकेशः are not "ending in" -दः, -जः or -ईशः, while गिरीशः, गणेशः and हृषीकेशः are.
  Endings that cannot be told reliably this way are left out (-दः, -गः, -गा, -हा). A vowel-initial ending is written
  after a consonant as its vowel sign, so it is matched by its written tails (-ईशः: गिरीशः, गणेशः).

A card is kept when its bank holds at least 12 answers, the filter removes at least 40 % of the base (else it is
the base card again), a jewel lies inside the overlap (a base jewel, else the rarest member that meets the base
build's jewel rule) and no member is sensitive; at most 6 per base (8 for a base of 500 members or more), spread
over letters and endings. It may be drawn for the daily when its base may and it has at least 3 answers under
rarity 300 (a filter card may be one of the daily's two cards without a first-year word, so none under 200 is
required). A card whose answers lie 80 % or more inside another filter card's of the same condition is refused (the
one on the broader base, or the daily one, is kept; reasons in the lock's retirements). The card's title is the
base's, without its bracket, with the condition joined by a no-break space ("Name a tree starting with अ",
"Name a god ending in -ईशः"), its label the base's with the letter or ending in Devanagari ("Trees · अ…",
"Sun words · -करः"; the game shows it in the player's script), and it has no chip. The prompt carries the condition
(`Prompt.filter`). Build of 16 Dec on the catalogue of data round 6: 293 cards (280 starts, 13 ends), 126 daily; 19 KB
gzip. A word is never "filed under" a filter card or, on a filter card, under its base: `filterMiss(typed, id)` gives
the condition instead: the card says "Doesn't start with ध." or "Doesn't end in -करः.". In IAST the letter is a quoted
consonant or vowel with a hyphen, on the card and in that line ("Name a mountain starting with ‘m-’"; "starting with
ma" read as an article and as if only ma- words counted; review v3 UX P1-3). A hint on a filter or shape card goes past the
letters its title gives and never spells a word with them (see Hints). The Mixed pack and the daily
hold at most one filter **or shape** card (both are word puzzles), never with its base card, never first; free play
draws only the filter cards marked for the daily (review v3 P1-51).

### Pack files (owned by the data build; never edited by hand)

`kosha/pack.json`: `{ version: 1, built, words: [[nominative, stem, gender, frequency]], refs: [string], glosses: [string] }`.
`kosha/catalog.json`: `[{ id, kind, title, chip|null, label?, gloss, daily, members: [[word, rarity, ref, gloss|-1, headId|null]], jewels: [word] }]`.
The game downloads the first two stored by column (v2.6, performance review r13: a return visit no longer spends ~190 ms writing V8's code cache for 31,000 small arrays, and the files are 150 KB smaller gzipped): `kosha/pack.columns.json` `{ version, built, nom: nominatives joined by newlines, stem: [n | stem] (n: cut n code units from the nominative), gender: one letter a row (m f n x, a = mf, b = mn, c = fn, d = mfn), freq, refs, glosses }` and `kosha/catalog.columns.json` (each prompt without `members`, plus `w`, `r` (rarity, each after the first as a change), `ref`, and sparse `g` / `h` maps for glosses and headIds), written by `kosha/build/05c_columns.py` and decoded by `kosha.ts` into the rows above; `kosha.test.ts` checks the two decode to exactly `pack.json` and `catalog.json`.
`kosha/filters.json` (`kosha/build/05b_filters.py`, run after `05_catalog.py`): `{ version: 1, built, words, bases: { baseId: [memberCount, hash] }, filters: [{ id: 'flt:…', base, filter: { type: 'starts'|'ends', value, tails? }, title, label, daily, pick: [index into the base's members], jewels: [word] }] }`. `hash` is FNV-1a (`hashString`) of the base's member nominatives joined by newlines.
`kosha.ts` imports the three as lazy chunks, checks every row for shape, and keeps them as they are; each filter record is
expanded into a prompt of kind `filter` whose members are the base's own rows. A filter file made from another build
(another `built` or word count, or a base whose members changed) is refused as a whole: outside production the load
stops with an error that says to re-run `05b_filters.py`; a production build logs it and plays without filter cards. As built on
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
| निमज्ज, आरभस्व, अग्रिमम्, फलम्, समापय, प्रतिगच्छ | the big buttons: Dive, Start, Next, Dive log, Finish, Back (`light.ts` WORDS; a screen reader hears the English) | imperatives of ni-√majj, ā-√rabh (ātmanepada), sam-ā-√āp (causative), prati-√gam; अग्रिमम् "the next one", फलम् "the result" (Sanskrit review, 17 Dec) |
| योजनानि, कोशात् | the depth unit ("3,000 योजनानि"; the count-up runs in hundreds, so it is always plural); the mark of a kośa-only answer ("from the kośa") | MW *yojana*; *kośa* |
| सं | the keyboard switch in the play screen's bar: सं (the akṣara keyboard) or En (English letters); a screen reader hears "Sanskrit keyboard" | short for संस्कृतम्, as on the platform's icon; a label, not a word (owner, 17 Dec, asked for it) |
| अमरकोशः, रामायणम्, महाभारतम्, ब्रह्माण्डपुराणम् | the source works the reveal names for a kośa-only answer ("अमरकोशः 2.5.1", "महाभारतम् 13.135"; `light.ts` WORKS) | the works' titles, nominative (ब्रह्माण्डपुराणम्: MW *brahmāṇḍa-purāṇa* n., round 14) |

Titles, chips and labels of the open prompts are catalogue data. Every other Sanskrit string on screen is read
from the packs or `@sdk`.

**No transliterated copy (owner, 17 Dec).** Sanskrit on screen is in Devanagari (IAST only under the player's IAST
setting, through `<SaText>`):
- The card titles, labels and the cards' own glosses name people and terms in Devanagari: "Name हनुमान् by any of his
  names", "Name a ग्रह by any of its names", "a name of हनुमान्". The rule (Sanskrit review): a vowel stem is written as the
  stem (राम, विष्णु, ग्रह), a consonant stem in its nominative (हनुमान्, ब्रह्मा, अप्सराः). An English plural takes the stem
  ("वानर and राक्षस"). The build does this (`05_catalog.py` DEVA_NAMES); "akṣara" became "syllable" in the one-syllable
  card. Dictionary glosses of answers are left as the dictionary words them.
- The reveal's locus is in Devanagari (अमरकोशः 2.5.1, रामायणम्, महाभारतम्; a sahasranāma's name: महाभारतम् 13.135, महाभारतम् 13.17, ब्रह्माण्डपुराणम्); the pack keeps the Roman source names.
- The result screen (shell): the summary is "<depth> योजनानि · <world>" and the review notes keep their Devanagari.
- Roman typing stays Roman: its line ("Roman keys work: gacchati, rAmaH.") shows only with a physical keyboard.

## Modes, levels, scoring

### One daily for everyone

The daily's seven prompts depend on the date only (its day number from the manifest's `firstDay`), never on the level.
The level sets the clock and the hints.

| Level | Clock per prompt | Hints per dive |
|---|---|---|
| 1 | 60 s | 3 |
| 2 | 45 s | 2 |
| 3 | 35 s | 1 |
| 4 | 30 s | 1 |
| 5 | 25 s | 0 |

**The daily plan (v3).** Each daily is one **puzzle card** (a filter card; on about one day in 7½ a shape card
instead), exactly **one lore card** (the epics and the tradition, the owner's wish: in every daily, never two), the
other cards with no member under rarity 100 up to `MAX_HARD_DAILY` = 2 in all (the puzzle and the lore card count:
decision D6, a first-year learner can answer at least five of the seven), and meaning cards with a first-year word
for the rest. The first card is a `kind` card with a first-year word (the one with the most, a large bank first);
the puzzle and the lore card are never first; the other six are shuffled by the date's seed. Only cards the catalogue (or the
filter file) marks `daily` are dealt.

Every class of card is dealt from a stream of its own (`daily.ts`): the lore cards (one a day; a lore stream needs
`MIN_LORE` = 12 of them), the other cards without a first-year word, the `kind` cards with one, the other cards with
one, the filter cards, the shape cards. A stream is a run of blocks that each
hold every card of the class once; block 0 is a seeded order, and in each next block a card may not come before
position ⌊`SPACING` · n⌋ − (n − p), where p was its place in the block before (`SPACING` = 0.8). So two showings of a
card are at least 80 % of its class's size apart, and about its size apart on average, while the order still changes
from block to block; keys spread each family (and each filter card's base) evenly over a block. How many cards a day
takes from each stream depends only on the earlier days' puzzle cards (a hard filter card leaves one hard slot), so a
day costs one pass over those puzzle cards and nothing is replayed. The two streams of cards with a first-year word
share their slots in proportion to their sizes, which gives every day a `kind` card to open with.

**Groups.** Every meaning card of the catalogue has a near-duplicate `group` (a card with none has its own id; a filter
card is in its base's). Cards of one group are kept `NEAR_DAYS` = 7 days apart where the released cards allow, and never
on one day (without groups, two banks sharing more than half count as one group). The streams are worked out in the
order lore, filter, hard, kind, other; a block is dealt position by position (the first released card, in key order,
with no related card of its own stream or of an earlier one within the window; else the least close one), then cards
still close to a related one swap places within the block where both may stand. A group whose cards cannot fit a week
apart at their own gaps (drink, birds, animals, lotus, produce, trees, fish: four or five meaning cards that each come
back every 25 days, plus their filter cards) is spread as evenly as it goes. Days are dealt in groups of four; inside a
group a card may change day with a card of its class (puzzle, lore, or any other meaning card), the hard cap counting,
to keep the other rules (a swap also weighs the related cards within a week of the moved cards): never a filter card
with its base (nor two cards of one base), no two cards of one group, no two banks sharing more than half of the smaller
(sun-words and names of the Sun), no two cards that share their chip or one of their three most familiar answers (UX
review v3 P1-7: "a fish" and "a fish or a frog" both open with मत्स्यः), every card a jewel no other card of the day has
(seven jewels stay possible, because a word scores once), at most `MAX_SMALL_DAILY` = 2 meaning banks under 60 where the
pool allows.

Over 730 days from 15 Dec on the catalogue of data round 6 (237 daily meaning cards, all with a group; 126 daily filter
cards, 18 shape cards): every rule kept on every day, a `kind` card first and one lore card on every day, 2 cards without
a first-year word every day, a filter card on 633 days and a shape card on 97. Related cards (one group; 530 pairs) come
within a week 302 times in 730 days, 270 of them in the seven crowded groups above (before groups and the spacing:
about 1,060 by bank overlap); the closest is 1 day (the crowded groups), 4 days for two lore cards. A lore card comes back
after at least 36 days (median 43); the other meaning cards after at least 17 (median 26); those without a first-year
word after at least 84 (median 117). A filter card after at least 115 (median 127), a shape card after at least 105
(median 120). Worked out from nothing in `dailyPlanSteps` in small steps (the table of shared words 24 cards a step, the
clashes 8 cards a step, a block 24 positions a step, a group's swaps a day a step; each block only after what it looks
at is dealt, so no step works out another block at once): in Node, day 1500 takes about 150 ms in all and day 3,650 about
220 ms, the longest step 5–13 ms (a garbage collection; nearly all are under 3 ms); `logic.test.ts` guards day 3,650.

`Game.tsx` asks for the plan through `dailyHistorySteps(seeds, before)` (version 2's call): `ANCHOR_DAYS` is now past
any day number, so the shell passes the seeds of every day since `firstDay` plus `RECENT_DAYS` = 6, and their number
minus `before` is today's day number (the seeds themselves are not read). The result is a `DailyPlan`: the seven ids,
and the ids of the six days before as a set. `dailyPlanSteps(day)` is the direct call. **When cards are added** (a new
catalogue or filter file), every block of every stream is cut again from the new pool: future dailies change, the
spacing holds again from that day on, and a card new to the pool can come at once. Today's dive does not change for a
player who has begun it if the save carries its prompt ids (`saveDaily(…, ids)`, below); without them a dive saved
before the update is replayed on the new plan, and if its log no longer fits, on the draw without a plan, else lost.

Without a plan (a catalogue too small for the deal, or a test that passes none) the daily is drawn on its own as in
version 2: an opening `kind` prompt with a large bank and an easy head (at least 8 first-year words where a `kind`
prompt has that many), then 2 `syn`, 1 `kind`, 1 `lore` and one of `verb` / `syn` / `kind` in shuffled order, and
the puzzle card last (a filter card twice as often as a shape card). Rules, relaxed in this order when a pool cannot
meet them: a prompt to avoid (a plain set passed as `avoid`); at most one meaning bank under 60; a jewel no earlier
prompt has; no two banks sharing more than half; at most `MAX_HARD_DAILY` prompts with no member under rarity 100.
Never relaxed: one puzzle card, and never a filter card with its base.

### Hints (v4, 16 Dec)

The owner: "The hints right now don't really work or aren't helpful." The first stage used to be the meaning of a
possible answer, which on a synonym, lore, shape or filter card was the card's own title ("Name a word for the sun" →
"sun"; "Name a sage" → "a sage": 72 % of synonym, 93 % of lore and 37 % of filter hints at levels 1–4), and the letters
came only on a second tap (`.e2e/hints-compare.ts --stats`). A hint is now a **word's skeleton**, after the letter
cues of the memory research (accumulating cues: Finley et al. 2011; vanishing cues: Glisky, Schacter & Tulving 1986)
and the "reveal a letter" and first-letter hints of word games (Spelling Bee's grid and two-letter list):

- **💡, first tap** (costs one of the level's hints): `💡 [picture] [meaning ·] पा _ _` — the first akṣara of a word,
  typed into the entry, and one blank per akṣara still hidden. The meaning is shown only when it says something the
  card's title, label and gloss do not ("🥤 drink, drinking water" for पानीयम् on the water card, "🥥 coconut" on the
  tree card; nothing on "Name a word for the sun"); a gloss that spells the word in Roman letters ("Hanumān",
  "rose apple (jambu)") or names another answer ("= चन्दनः") is not shown. A grammar card shows the form's case and
  number without what the card already shows (`grammarClue`, UX review v4 P2-6): "प्रथमा एकवचनम्" on the card of राम,
  "प्रथमपुरुषः एकवचनम् of पठ्" on the present-tense card (its chip लट् and the root's English dropped).
- **💡, second tap** (free; the button shows **+** while there is more, **✓** once this card's hint is all shown, the
  dive's count otherwise; UX review v4 P2-4): about half the word (`ceil(n / 2)` akṣaras, at least one more than the
  first stage) — `पानी _` — also typed into the entry. A word of two akṣaras has no second stage.
- **Never the whole word.** At least one akṣara stays hidden that neither the hint nor the card's title gives. On a
  puzzle card the title's own letters ("starting with श", "महा-", "-करः") count as given: the first stage goes on to the
  first akṣara with a letter the title does not give (`सा _ _` on "starting with स"), and an ending the title gives is
  never completed by the hint. Nor does a hint type an answer of its own: letters the card would take as they stand
  (भूप is भूपः's stem on the king card; वि is विः on "a bird starting with व") are cut back an akṣara at a time
  (`safePlan`; a word that loses its letter so gives way to the next, and a first stage left with no letter at all shows
  the second stage's at once: never a bare `_ _ _`, UX review v4 P2-5).
- **The entry.** The letters shown are typed into the entry when it is empty, holds a refused word, or holds fewer of
  those letters; a word of the player's own is left alone (✕ clears). The keyboard is new to many players, and the
  swipe adds to what is there.
- **Which word** (`hintTarget`, in this order): a taught word (rarity under 300, never a kośa-only tail word, never a
  word already used); not the card's chip, a one-akṣara word or a word the title spells ("-पतिः" → पतिः); of the
  player's level; whose first stage shows a letter the card does not; of the lowest tier, foam and shell counted as
  one; a course word (a platform item stands behind it); the **easiest spelling** — its conjuncts (at most 2) plus one
  for five akṣaras or more; with a meaning or a picture to show; then the most familiar. (UX review v4 P1-1: the first
  v4 ranking preferred a word with a second stage and often hinted the hardest word on the card — उच्चैःश्रवाः,
  हस्तिनापुरम्, साङ्ख्यम्. On the 415 daily cards at level 2 the hinted word has a conjunct on 72 cards instead of 197
  and five akṣaras or more on 11 instead of 21; a same-band word with fewer conjuncts was passed over on 12 cards
  instead of 92, each time for a course word or a word whose first stage shows a new letter; `.e2e/hints-diff.ts`,
  `.e2e/ux4-hints3.ts`.) The lore lists have no measure of fame (their rarity is the list's order): a fame rank from the
  data build would let the hint prefer गायत्री to बृहती.
- **Where.** In the card, under its title. On short phones held upright (portrait, height ≤ 620 px: 375 × 548,
  320 × 568) the card has no room for it without scrolling its title away, so the same line sits in the bar's status
  slot beside 💡, over the entry it types into (a refusal or a "Did you mean" takes the slot while it shows; UX review v4
  P1-4).
- **Scoring.** A hinted word scores its own tier, as it would unhinted: the hint costs a hint, not points. Hints lead
  only to familiar words — on the catalogue of 17 Dec every hinted word at levels 1–4 is foam (84 %) or shell —
  so a hint can never make a dive deep, and a learner reaches a word they half knew instead of a blank.
- The budget per dive stays 3 / 2 / 1 / 1 / 0 (table above): with a hint that helps, it is the budget that keeps them
  rare.

### Packs (endless and practice)

Mixed · Synonyms · Kinds · Epics · Shapes · Verbs · Grammar. A pack of one kind is offered when the catalogue
has at least `MIN_PACK` = 5 prompts of it; when it has fewer than seven (Verbs has six after D3), the dive takes
all of them and is topped up to seven from the whole open catalogue under the same rules. Grammar from level 2.
Mixed is the daily's recipe drawn without a plan over every open prompt: one puzzle card at most (a filter card
twice as often as a shape card), last. Filter cards are in no other pack (the Shapes pack keeps its shape cards).
Endless has the level's clock; practice has none.

### Stars

Three stars and two stars by points, per level; one star for four accepted answers or 60 points (level 1: two
answers or 20 points, because of the prompts a beginner must pass).

| Level | 2★ | 3★ |
|---|---|---|
| 1 | 65 | 70 |
| 2 | 125 | 200 |
| 3 | 145 | 245 |
| 4 | 150 | 245 |
| 5 | 150 | 245 |

**Copying the examples is 1★ (UX review v3 P1-6, 16 Dec).** The word printed on a card's chip always scores as foam
(10 points), whatever its rarity: it heads the card's answers and takes a foam place. A player who types only the
examples scores at most 60 on a daily (six cards with a chip; the filter card has none), so level 1's 2★ is 65; foam-only
scores at most 50. A chip bot (`sim_daily.mts`, `logic.test.ts`) must stay at 1★ on ≥ 95 % of dailies at every level
(it is at 100 %). The cost at level 1, on the catalogue with groups: the random known word bot reaches 2★ or more in
23 % of dailies and the rarest of three in 46 % (3★ in 45 %), so level 1's 2★ band is now ≥ 20 % / ≥ 40 % (it was
25 % / 50 %): level-1 scores sit on 50 / 60 / 70, and no 2★ line above 60 keeps the old band. Level 1's 3★ stays 70,
one shell above 2★: a beginner's scores are coarse, and the brief's band (the rarest of three 3★ in 35–75 %) needs it. At levels 2–5 the new
catalogue raised the rarest of three to 3★ in 70–73 %: 3★ moved to 200 / 245 / 245 / 245 (now 65–69 %).

**Re-set for the daily plan (v3, 16 Dec)** with the bots of `logic.test.ts` on the plan's first 200 days: every
planned daily has its two cards without a first-year word and a filter card on most days, so the same bots score less
than on version 2's dailies; 3★ at levels 3–5 moved from 235 to 240 when every daily got its lore card (the rarest of
three reached 3★ in 72 % at level 3, above the band). Level 1: foam-only at most 50 (1★ in every dive), random known
word median 55 and 2★ or more in 50 %, rarest of three 2★+ in 68 % and 3★ in 43 %. Levels 2–5: random known word
exactly 2★ in 58–74 %, rarest of three 3★ in 58–65 %; jewel 700. `kosha/build/sim_daily.mts` prints these figures and the closest thresholds
that keep the bands; re-run it whenever the pack or the filter file changes. Version 2's tuning, kept for the record:
set with bots on daily seeds (`.e2e/v2-bots.ts`; level 1 also `.e2e/cr4-bots.ts`, 400 seeds). Levels 2–5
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
begun at. A finished daily reopens as a read-only log whose **Back** goes to the title screen (it used to leave
the game). The record may carry `ids`, the dive's seven prompt ids (`saveDaily(…, ids)`): a restore then replays on
those prompts whatever today's plan says, as long as the catalogue still has all seven; this is what keeps a begun
dive whole across a catalogue update during the day (`Game.tsx` passes them); a record without them is replayed on
today's plan.

**Copy result (as Krillion).** The dive log's button is **Copy result**; it copies the card to the clipboard and
says **Copied!**. There is no share sheet: a page inside a frame (the claude.ai test build) may not open one, and
Krillion only copies. The card (`card.ts`), in Krillion's shape:

    शब्दसागरः #2 🌊 600
    💎💎💎💎💎⬛💎
    https://samskuru.vercel.app/#/play/shabda-sagara

Line 1 is the name, the dive number (the title screen's: both count from the manifest's `firstDay`, 2026-12-15 =
Dive #1, through `dailyNumber` in `@sdk`; ∞ for an endless or practice dive, as Krillion's "Krillion ∞"), the
game's sign 🌊 (Krillion's is 🦐) and the points. Line 2 is one emoji per prompt, the tier scored, ⬛ for a prompt
with no answer (Krillion's miss; it was ✖️), no level. Line 3 is a link a friend can open: the game in the
Samskuru app, or the standalone site's own address; a framed page has none, so its card is two lines. Copying tries
the Clipboard API, then the copy command; when both are refused the card opens in a small box, selected, with its own
**Copy** (which selects and copies inside that tap, as iOS needs), a line "Or press and hold the text to copy it." and
**Done** (Escape too; focus goes back to Copy result). "Copied!" is also announced. The two buttons of the dive log
share the width and never wrap. The manifest's `ownShare: true` removes the shell result screen's own Share button
(it used `@sdk share()`, which failed in a frame and copied another format; review v3 UX P0-2). `@sdk share()` itself
now falls back to the clipboard and then the copy command when a share sheet is refused, for the other games.

**Short phones held upright** (≤ 620 px high: iPhone SE in Safari, 320 × 568): the keys are 38 px and the top line
drops the world's name (the gauge beside the card names it), so a two-line title is never under the 💡/⏭ bar (review
v3 UX P0-1). Below 330 px wide the depth line drops "yojanas".

### Standalone site (single-game build)

`SAMSKURU_GAME=shabda-sagara node tools/vercel-build.mjs` writes `dist/` as the game's own site: it opens on
the title screen, the installed app's name is "शब्दसागरः · Śabdasāgaraḥ" (web manifest `name`, `short_name`,
`description` rewritten), the tab title and search result are the site copy's (below), the bar has no ✕ (nothing to go back to), the card's link is the
site's own address, and the shell's result screen says **Back** (it restarts the game) instead of "Back to games".
In the Samskuru app nothing of this changes except that ✕ on the title screen leaves without asking and the
help sheet does not open by itself (both from the manifest's `titleScreen`). Platform edits are listed in
`PLATFORM-BUG-from-shabda-sagara-qa.md` (§6).

**Search result and link preview (owner request, 17 Dec: "show like the Krillion one", tagline प्रतिदिनं निमज्ज,
domain samskrillion.com).** `site/site.json` holds the copy: search title "शब्दसागरः · the daily Sanskrit dive" and a
149-character description naming three real daily cards ("like a divine weapon, a word for fire or a colour"; two lore
cards never share a day); link-preview title "शब्दसागरः · the daily dive"; the share image's words. `node
tools/og-image.mjs shabda-sagara` renders `site/og.html` (the play screen's sea, the title screen's scallops, the
jewel emblem; centred, so a square crop keeps the name and tagline) to `site/og.jpg`, 1200 × 630, about 60 kB
(WhatsApp drops images over about 300 kB), and stamps `site/og.sha256` so a test fails when the image is older than
the copy. The build copies it to `/og.jpg` and writes the title, description, canonical link, Open Graph and X/Twitter
tags (the image address carries `?v=<hash>`, so apps that cache previews fetch a new image) and WebSite structured
data (the site name Google shows; "Ocean of Words" as its fallback, no IAST) through `tools/site-head.mjs`. Absolute
links use `SAMSKURU_SITE_URL`, else the Vercel production domain, else site.json's domain; the build warns while the
address is not the domain the image names. `tests/contract/site.test.ts` checks lengths, the image and its stamp, the
tags, and that every Sanskrit word has a source. The tagline is प्रतिदिनं निमज्ज, "dive every day" (owner, 17 Dec, evening; it replaced शब्दसागरं निमज्ज): the
indeclinable प्रतिदिनम् "day by day, daily" (MW) with the Dive button's निमज्ज, म् as anusvāra before न.

Domain: samskrillion.io (owner, 18 Dec: the address Krillion players will guess; registered at Cloudflare, so its DNS
stays there). On the Vercel project `shabda-sagara`: samskrillion.io, with www.samskrillion.io redirecting to it
(308), and shabda-sagara.vercel.app redirecting to it too (a host redirect in the standalone repo's `vercel.json`, which
also holds the single-game build command), so .io is the one address (live 18 Dec). In the Cloudflare zone, DNS-only (grey cloud, so Vercel issues the certificate): A records for the bare
domain to Vercel's recommended addresses (216.198.79.1 and 64.29.17.1 on 18 Dec) and a CNAME for www to the
project's Vercel target. Absolute links in the head come from the Vercel production domain at build time, so a
production build after the domain is attached carries samskrillion.io. If the domain changes, change `domain` and
run the image command again.

## UX notes

- The title screen renders before the word lists arrive. Dive pressed early goes in when they are there. If
  they cannot be had (a chunk that does not arrive, a pack that fails `installKosha`'s checks, or a dive that
  cannot be set up from it), the title screen says "The word lists did not load." with a **Reload** button, Dive is
  off and dimmed, and the error goes to the console; a daily that was being resumed shows the same screen, never
  an empty sea or the crash screen. Reload resumes the stored dive once the lists can be had.
- **Words shown unasked** (decision of round 3, after the Sanskrit reviews): the dive log's per-tier samples and
  the result list's example for a missed prompt are taught words only (rarity under 300); the jewel tier shows the
  prompt's jewel only. A kośa-only (tail) word is shown only when the player typed it. Hints point only at
  taught words. The swipe strip offers only words that some prompt holds (a pack row the data build withdrew from
  every prompt is never offered); tail words stay in its dictionary, so a rare answer can still be swiped.
- **A prompt without a gloss** (`gloss: -1` in the catalogue) is accepted: its members without a gloss of their
  own show no meaning (a hint's meaning then falls back to the platform sense behind the word, if any).
- Banks, near-miss tables and the word list are built in steps of a few milliseconds between frames while the
  title screen is idle; a caller that cannot wait finishes the same steps at once.
- The suggestion strip keeps 38 px above the keys. Worst case at 360 × 640: ⏎ ends at 622 px (`.e2e/ui2-fit.mjs`).
- Small phones (height ≤ 700 px): the title is 18 px and its chip runs on after the title's last word, so a
  two-line title, its chip and a two-line hint fit the card; a hint just shown is scrolled into view in the card.
- Phones held sideways (`orientation: landscape` and height ≤ 500 px): two columns. Play: depth, card, status and
  entry on the left, the keyboard on the right (keys 40 px high at ≤ 400 px); reveal and Next on the right.
  Title screen: a 112 px sky, Dive and the points on the left, mode, level and packs on the right.
- Arming: Next ignores input for `ARM_MS` = 900 ms after a verdict (a second tap on ⏎ lands where Next appears),
  and Start does the same after Next (a double tap on Next lands on Start). Both show `aria-disabled` meanwhile.
- Swipe tip: "Swipe across letters to type a word" with ✕, in the status slot, with the drawn helper over the keys,
  the first time the akṣara keyboard is up; gone for good once the keys are touched, it is dismissed or the prompt
  ends (store `swipeDemo`).
- The keyboard switch reads "सं" and "En" (pressed-state buttons named "Sanskrit keyboard" and "English letters").
  The title screen reads the level "Level 2"; under Dive only the daily's number and the best depth (the mode is
  named once, in the mode switch).
- Seven packs are one row that scrolls sideways, with the picked pack brought into view.
- Help sheet (the shell's, opened by **?**): description and three steps, 27 words, no level or mode pills.
- Contrast: the refusal text and "Pass?" in the dark theme 7.4:1 (was 3.1); the placeholder 4.2 light / 5.2 dark
  (was 2.5 / 3.3). The dive log's Copy result / Finish bar has its own backing.
- Motion: the sky, sun, clouds and waves stop once the dive has begun (11 running animations while answering, none
  off screen; was 19 with 9 on the sky). Under a shell sheet everything pauses except the title screen's one-shot
  entrance, so the title is never left at its empty first frame.

## Performance (version 2.2, code round 4; measurements in `/home/claude/notes/code-round4.md`)

- **Two chunks.** The title screen's chunk (`Game.tsx` with `light.ts`, `Home`, `Scene`, the keyboard, `kosha.ts`)
  carries no platform pack: 59 KB raw. The rules and banks (`engine.ts` → `logic`, `content`, `match`, with
  dhatu, vocab, sentences, sandhi, shabda, subhashita, samasa) load with `import()` next to the three word-list
  files (pack, catalogue, filter cards), after the title is up. `light.ts` holds tiers, worlds, the dive's constants and the pure helpers the title
  and frame need (`content.ts` and `logic.ts` re-export them; tests may import from either).
- **After the lists arrive**, set-up runs in slices of ≤ 5 ms between frames (`prepare`: prompt infos via
  `infoSteps()`, then today's plan via `dailyHistorySteps`), then the dive is set up, then the swipe index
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
5. `FAMILIES` is the five open kinds, `filter`, and the eight grammar families; no `cat`, `adi`, `aksharas`, `sankhya` prompt id exists.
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
15b. **(2.1)** `locusOf`: "Amarakośa 2.5.1" → itself; "AK 2.6.56" → "Amarakośa 2.6.56"; "Rāmāyaṇa (corpus)" → "Rāmāyaṇa"; "Mahābhārata (corpus)" → "Mahābhārata"; "Mahābhārata 13.135" → itself; "Brahmāṇḍapurāṇa" → itself; "dictionary", "corpus (DCS)", "curated list", "course vocabulary", "Amarakośa" (no verse), "Śabdakalpadruma" → null.
15f. **(2.7)** Names from the hymns: every entry of `kosha/build/curated/sahasra-names.json` is an answer of its card; an answer the hymn brought (its source the hymn's locus, "Mahābhārata 13.135", "Mahābhārata 13.17", "Brahmāṇḍapurāṇa") has a rarity of 300 or more and `locusOf` gives that locus; over 600 such answers on each card; lore:deity takes none of विश्वम्, अन्नम्, भूतकृत्; the words left out (रतिप्रिया, मदशालिनी, विप्रप्रिया, विश्वयोनिः, ब्राह्मणप्रियः, रुद्रः and शिवः on Viṣṇu's card; ऊर्ध्वरेताः, हरिः, विष्णुः, शक्रः on Śiva's) answer nothing there; ललिता भवानी अम्बिका उमा गौरी दुर्गा are familiar answers (under 200) of syn:lalita; भगाराध्या, लिङ्गाध्यक्षः answer nothing; `filedUnder` gives हरिः on syn:shiva and विश्वम् on lore:deity Viṣṇu's label, never a hymn card's for जगत्, वसुः, कान्ता on syn:earth, syn:wealth, syn:water, and भवानी on syn:lakshmi Pārvatī's; kind:school-thing has पुस्तकम्, लेखनी, विद्यालयः, शिक्षकः, परीक्षा.
15h. **(2.7.3)** MW entry senses: अजा, छागी, छागा answer syn:goat-or-sheep and none is its jewel; अजा is still an answer of kind:animal; a later headword's sense (महिषी on syn:boar-or-buffalo, वडबा on syn:horse, सवनम् on syn:fire) has a rarity of 650 or more; हंसी answers syn:swan, भुजगी syn:snake, क्ष्मापतिः syn:king; कुल्या answers nothing on syn:river; the round-16 review's drops (भियाः, व्योमा, अम्बया, रायः, नवकालिका, मध्या, दूती on their cards) answer nothing there, and a dropped word reaches no class card through the feed.
15i. **(2.7.4)** Linked Amarakośa sets: जरद्गवः, महोक्षः (2.9.61) and नैचिकी (2.9.67) answer syn:cow-or-bull; भेकी (1.10.24) syn:fish-or-frog; करिशावकः (2.8.35) syn:elephant; आजानेयः (2.8.44) syn:horse; अजा (2.9.76) syn:goat-or-sheep, each sourced to its set; none of the first six is its card's jewel; सितः, जवाधिकः, कुलीनः (syn:horse) and वन्ध्या (syn:cow-or-bull) answer nothing there.
15g. **(2.7.1)** The Karṇa card: syn:karna is built and dealt, its title is "Name कर्ण by any of his names"; कर्णः राधेयः सूतपुत्रः वसुषेणः are its familiar answers (under 200) and कर्णः carries the card's gloss, not the ear's; सूर्यपुत्रः, राधासुतः, आदित्यतनयः, अङ्गराजः, अङ्गेश्वरः, अङ्गपतिः, अर्कपुत्रः answer it and रवितनयः is not its jewel; सौतिः and वृषसेनः answer nothing there; सूतपुत्रः answers syn:epic-hero; no card title or label names इन्द्र, यम, अर्जुन or बुद्ध in Roman letters.

**`match.test.ts`**
16. Version 1's verdict tests, on banks taken from the catalogue: exact, stem, visarga-h, malformed, elsewhere, ending, near, unknown; the slip table and budgets.
17. A tail word's stem is accepted like its nominative (`via: 'stem'`).
18. A kośa word of another prompt is `elsewhere`, never `unknown`, and a slip of a word whose misspelling is itself a kośa word is not suggested.
19. Head preference: one taught word and one or more tail words equally close → the taught word is suggested; two taught words → `near`; a tail word strictly closer → `near`; a lone tail word → suggested. A jewel-tier tail word is never suggested when a taught word is as close.
20. `answerByKey` returns the answer for its own key and null for a stem.
21. `check()` p95 under 5 ms on the largest bank over 4,000 mixed inputs; `warmSteps(ids)` run to its end leaves verdicts identical to a cold `check`.

**`logic.test.ts`**
22. Without a plan, `pickPrompts(seed, level, 'all', true)` is the same for levels 1–5 over ≥ 200 seeds; seven distinct ids; the first is a `kind` prompt; counts per kind are 2–3 `syn`, 2–3 `kind`, 1 `lore`, one filter or shape card, 0–1 `verb`; never a filter card with its base; only `daily` prompts; at most one meaning bank under 60; no pair with `bankOverlap` above 0.5. A jewel bot scores 700 on every planned day.
22a. **(2.1, D6)** Over ≥ 1,000 seeds no daily holds more than `MAX_HARD_DAILY` (2) prompts whose `easy` is 0.
23. Packs: `packsFor(1)` has no `grammar`; `packsFor(2)` has it; `grammar` gives only grammar families and respects `minLevel`; an unoffered pack falls back to `all`.
23a. **(2.1, D9)** A pack of one kind is offered iff the catalogue has ≥ `MIN_PACK` (5) prompts of it; its dive holds every prompt of that kind when there are fewer than seven, is topped up to seven distinct open prompts, and holds only that kind when there are seven or more.
24. **(v4)** Hints point only at answers with rarity under 300, in the order of PRD → Hints; `canHint` is false when none is left or no hints remain, and after the first stage when there is no more to show; the skeleton never shows a whole word (with the title's own letters) and never types an answer of the card, and on ≥ 95 % of prompt × level pairs its first stage shows a letter the card does not; a hinted word is never deeper than shell and scores its own tier.
25. `toResult`: mastery events only for answers with `senses` (a `headId`), none for a tail word, `correct: false` for a corrected spelling; review notes use the prompt's `label` (an unanswered prompt: "<label> · missed", with a taught word or else the jewel as its example, never a tail word); a review `en` is empty when the answer's gloss is the prompt's own; `share` is seven emoji with no level suffix.
25a. **(2.1, round 3)** `logRows(...).samples`: over ≥ 300 dives no sample outside tier 5 is a tail word; tier 5 holds at most the prompt's first jewel; a tier whose answers are all tails has an empty sample list (its count is still given).
25b. **(v4)** `hintView` gives the meaning (the answer's gloss, or its first sense's) only when it has a word the title, label and gloss lack and does not spell the word in Roman letters; `head` / `hidden` / `size` / `more` are the skeleton.
25d. **(2.7.2)** A point is 200 yojanas: one jewel reaches वितलम्, four reach पातालम्, seven read "140,000 योजनानि · पातालम्";
the gauge and the scene's floor end at पातालम्'s 70,000; a best saved in the old unit is doubled once, and a new
player's store gets only the unit mark.
25c. **(2.1)** `swipeWords()` yields no pack word that no catalogue member holds.
26. Stars (on the plan's first 200 days): the bot table of this document holds within a tolerance (foam-only 1★ in every dive at every level; at levels 2–5 random known word median 2★ and rarest of three 3★ in 40–70 % of dives; at level 1 random known word 2★ or more in ≥ 20 % and rarest of three in ≥ 40 %; copying only the printed examples 1★ in ≥ 95 % of dives at every level; jewel bot 700 and 3★).
27. Daily persistence: save, restore and replay as in version 1; a record with `v: 1` restores to null; `idle()` needs no pack.
28. Simulation: full sessions for levels 1–5 over ≥ 25 seeds in each mode and pack (win, lose, pass, timeout, suggestion taken).
29. `probe(state, typable)` returns a jewel, a foam word, a `tailWord` that is a non-jewel tail answer, an `elsewhere` word that is not an answer, and a typo that earns a suggestion.

**`glide.test.ts`** (owned by the swipe engineer; v4 additive swipes, 16 Dec)
- Whole words on an empty entry keep the accuracy floors of version 3; with beginnings offered the first
  candidate is unchanged for every clean and low-noise swipe, and a beginning displaces a word only by fitting
  the path better.
- A swipe continues the entry: every candidate is the entry plus keys and a dictionary word or the beginning of
  one; pieces of 1–3 akṣaras and the rest of a word after any cut (akṣara boundary or after a virāma) meet floors
  at four noise levels.
- Cluster boundaries: पुस् + तकम्, गच् + छति, राम् + आय → रामाय, सं + कल्पः → संकल्पः (anusvāra kept), an
  anusvāra inside the entry; an entry that begins no word reads the swipe as a new beginning.
- The strip: candidates are whole entries that keep the entry; a pick swaps only the last swipe's part; ⌫ straight
  after a swipe (or a pick) restores the entry before it, after another key it is an ordinary ⌫; a refused word's
  empty base starts a new word; long results are labelled "…" + their last five akṣaras.
- Decoding stays fast (60,000-word index: p50 under 10 ms, p95 under 30 ms in the unit run, starting and
  continuing swipes mixed).

**`e2e.spec.ts`** (done; 21 tests)
30. Daily: seven jewels on the akṣara keyboard reach the log, 700 points, 3 stars, a seven-emoji share with no suffix; the first prompt is a `kind` prompt; the dive has a `syn` and a `kind` card and exactly one filter or shape card; every card is one sentence beginning "Name"; the dive log's share text carries the title screen's dive number (one number).
31. Refusals cost nothing: unknown; known elsewhere ("Filed under …" or "Not on this card."); reuse; a slip earns a question and a yes scores one tier lower; a hint types its letters into the empty entry and shows a blank per hidden akṣara, a second free tap shows more when there is more; pass in two taps; the jewel is shown only on request.
32. Time up submits the entry; an empty entry scores nothing.
33. A reload resumes the prompt and its clock; a finished dive is read-only, its Back goes to the title screen, and Dive there shows the log again.
34. Two sessions get the same seven ids; level 1 and level 5 get the same seven ids, with 60 s / 25 s clocks and 3 / 0 hints.
35. A kośa word is accepted and the reveal shows the kośa mark, then a locus only if there is one, never "dictionary"/"corpus"; the reveal does not print the prompt's own gloss; a well-known word has no such line.
36. Practice offers seven packs, has no clock, and the grammar pack gives only grammar prompts; level 1 has no grammar pack; the synonyms pack gives seven `syn` prompts.
37. Physical keyboard, IAST script, title-screen links, and the 360 × 640 fit, as in version 1.
38. A word swiped with real touch events lands in the entry, the strip marks it, ⏎ is still on screen. **(2.5)** The title screen has no keyboard switches; the first time the akṣara keys are up the swipe helper's dotted path runs from ज to ्, takes no touch, still under reduced motion; a key tap types and ends it; never again after a reload.
39. First visit in the app (no `e2e`): the title screen with Dive drawn (opacity 1), no help sheet; ✕ on the title screen leaves without "Leave this game?".
40. Single-game build (`window.__SAMSKURU_GAME__` set, storage empty): title screen, no help sheet, no ✕, **?** present.
41. 640 × 360 and 844 × 390: Dive, a mode link and both level steps on screen; while answering the card, entry, the keyboard switch, hint, pass, a key of each of the five rows, ⌫ and ⏎ on screen; the reveal and Next on screen; no sideways scroll.
42. 360 × 640: on a prompt whose title wraps to two lines, a hint (both stages) lies wholly inside the card and the title is still in view.
43. A forced tap on Next and an Enter right after a verdict leave the reveal up; a forced tap on Start right after Next leaves the preview up; both work once armed.
44. The swipe tip shows on the first prompt, takes no height (⏎ ≤ 640 at 360 × 640), goes when a word is typed, does not come back after clearing or a reload.
47. **(2.5)** English letters by default: the field has the focus in the preview and after Start, ends in the top 62 % of a 360 × 640 screen, and sends with Enter; the reveal has no field and Next has the focus; Next brings the field back focused; सं shows the akṣara keyboard with the entry kept, En brings the field back focused; the choice survives a reload. (Most other browser tests start with the akṣara keyboard stored as the choice: `OpenOptions.storage`.)
45. Word-list chunks aborted on a reload in the middle of a daily: the title screen with "did not load", a Reload button, Dive disabled, no crash screen; with the chunks back, Reload resumes the daily at its second prompt.
46. **(2.2)** Rules and word-list chunks held back: Dive tapped → the title stays, the button is `aria-busy` with the waiting dots; released → the preview.

**Logic additions (2.2), for `logic.test.ts`** — 22b. `pickPrompts(..., true, avoid)` never returns an id in `avoid` when the pool allows (relaxation order: avoid first, then small bank, jewel, overlap, hard cap); without `avoid` the result is unchanged. 22c. `dailyHistorySteps(seeds, before)` run to its end equals `dailyHistory`; its result is the union of the last `RECENT_DAYS` draws; deterministic. 22d. Over 150 consecutive days drawn as `Game.tsx` draws them (anchor every `ANCHOR_DAYS` from `firstDay`), every 30-day window holds ≥ 110 distinct prompts. 22e. `restoreDaily(raw, …, avoid)` restores a dive saved without the exclusion. 15c. `infoSteps()` run to its end makes `koshaInfos()`/`grammarInfos()` equal to a cold call.

**Filter cards and the daily plan (2.3, v3)** — `kosha.test.ts`: 3c. `firstLetter`/`matchesFilter`: क्षमा starts with क्ष and not क, क्रोधः with क, श्रीः with श्र, अ is not आ; -पतिः matches वाचस्पतिः and सेनापतिः, not पतिः or a bare stem; -ईशः matches गिरीशः and गणेशः, not ईशः. 3d. `installKosha(pack, catalog, filters)` expands a record into a `filter` prompt whose members are the base's own rows at `pick`. 3e. A stale or broken filter file (another `built`, word count, changed or missing base, a pick out of range or out of order, a jewel outside the pick, a duplicate id, no condition, a base that is not a meaning card) is refused with an error that says why; with `strict` false the pack loads without filter cards and the error is logged. 3f. The shipped file: every pick meets its condition and every base member that meets it is picked; the floors of the build step; ids locked. `content.test.ts`: 15d. a filter prompt is built from its base's rows (same rarity, source, gloss), tiers by absolute counts, jewels last, its info names the base. `logic.test.ts`: 22f. 730 planned days keep every daily rule (one puzzle card, never first, never with its base, exactly one lore card, ≤ 2 hard, no overlap, a jewel of its own, a `kind` card first). 22g. Spacing over 730 days: a meaning card after ≥ 10 days (median ≥ 18), a lore card after ≥ 30 (median ≥ 35), a filter or shape card after ≥ 80 (median ≥ 100); cards of one group within a week on ≤ 3.5 % of days where the group has room (3 % until 2.7.1, when the Karṇa card's re-deal took the count from 21 to 23 of 730 days with the same kinds of pairs) (its cards need under ¾ of the days a week apart); never two of one group, nor two that share a chip or an easiest answer, on one day; every daily card is dealt. 22h. The plan is the same at every level, for every seed (which orders cards 2–7 only), through the shell's history call and in steps; a fresh process works out day 3,650 to the same seven cards in under 1.5 s, no step over 40 ms (typically about 220 ms, steps under 10 ms). 22k. Free play draws only daily filter cards. 15e. `filterMiss`, `Prompt.filter`, `filedUnder` never naming the base; the chip answer is foam. 22i. `daily.ts` alone: a block deals every card once, two showings are ≥ ⌊`SPACING` · n⌋ apart, a family is spread over the block; a group's swaps keep the rules on a synthetic pool. 22j. A save with `ids` restores on them under another plan; unknown ids are ignored; a dive drawn without a plan still restores. Gate: `node --import tsx src/games/shabda-sagara/kosha/build/gates_filters.mts` after `05b_filters.py`.

**Platform (`src/sdk/share.test.ts`, owned by the platform; recommended)** — `dailyNumber` counts from `firstDay` when given (#1 on that day, never below 1) and equals `puzzleNumber` without it; `shareText` ends with the app link unless `standaloneGame()` names the game, then with the page's own address; `validateManifest` rejects a `firstDay` that is not YYYY-MM-DD.

## Out of scope / later

- An online judge, or any model deciding whether a word fits.
- A review queue for unknown words (needs a backend and a privacy note).
- Adjectives, indeclinables and plural-only words in the kośa pack.
- Player-frequency rarity; an archive of past dives.

## Open questions

1. **Licences** (above): a data licence for the Amarakośa net, and whether the project will ever be commercial.
2. **Level 1.** 53 of the 165 daily-marked prompts have no first-year word (pack of 16 Dec 07:19), and 66 of the
   126 daily filter cards. D6 caps them at two per daily, and the daily plan fills that cap every day (so that such
   cards come back as often as the others allow); with a filter card most days, level 1's stars were re-set to 55 / 70.
   More first-year heads in the catalogue would let the rule relax.
5. **Filter cards supported by the data.** The spec hoped for 700 daily filter cards (two years of one a day without
   a repeat); the 16 Dec pack supports 126 under the rule above (110 under the spec's stricter one, which also wants
   an answer under rarity 200), because most synonym sets are too small for a letter or an ending to leave 12 answers.
   Each comes back after about four months. More meaning cards (v3 part A) add more.
3. **Human review** of the kośa pack: the head of each prompt, the hand-keyed lore lists, the jewels.
4. **Standalone after a finished daily:** the result screen's Back restarts the game, which opens today's
   read-only log (its Back then goes to the title screen). Opening a finished daily on the title screen instead
   would change the reload behaviour that e2e item 33 pins.
