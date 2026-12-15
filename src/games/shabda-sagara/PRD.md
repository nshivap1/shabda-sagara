# शब्दसागरः · Śabdasāgaraḥ — Ocean of Words

| | |
|---|---|
| **Id** | `shabda-sagara` (permanent; folder name) |
| **Status** | built v1.0.0 (beta until the game-local Sanskrit in `REVIEW.md` is signed by a human reviewer) |
| **Kind / inspired by** | daily — after *Krillion* (krillion.io): seven open prompts, one typed answer each, the rarer the answer the deeper you sink |
| **Skills / levels** | shabdakosha (primary), vibhakti, kriyapada, krdanta, sankhya, samasa · L1–L5 |
| **Modes** | daily · practice · endless |
| **Session** | 4–6 minutes, 7 prompts |
| **Build size** | L |

Reading of the request: "Crillion" is taken to be **Krillion**, the daily rare-answer word game, not the 1988
ball game *Crillion* (which Samskuru already has as `varna-gola`). Everything the owner listed — spelling
tolerance, fuzzy autocorrect, "comprehensive enough" answer lists — belongs to Krillion.

## Learning objective

After 20 dives a Praveśa–Paricaya learner (a SAFL graduate, or a teenager in year 2–3) recalls Sanskrit words and
forms **from nothing but a category or a grammatical description**, spells them on an akṣara keyboard under mild
time pressure, and has started to reach past the first word that comes to mind: खगः instead of पक्षी, the dual
instead of the singular, लङ् instead of लट्. Free recall with self-chosen difficulty is the skill between
recognising a word in a list and using it in speech.

## Why people come back

- **One shared daily dive** per level, with a spoiler-free share card (seven tier emoji and the depth).
- **Self-set difficulty.** The same prompt is safe for a beginner (गजः) and a puzzle for an advanced player
  (what is the rarest animal I can spell?). No level select is needed to make it harder.
- **The reveal.** After each answer: the tier, how far it sank you, and how many answers sit in each tier.
  After the dive: what the jewel was. "One more dive" comes from wanting the jewel next time.
- **A destination.** Depth is counted in yojanas through the seven lower worlds; a perfect dive (seven jewels,
  70,000 yojanas) reaches the floor of Pātāla. Personal best: deepest dive.

## What Krillion does, and what is kept

Researched from krillion.io and its FAQ, four independent how-to-play guides and the MIT-licensed OpenKrillion
re-implementation (no code or data was copied).

| Krillion | Here |
|---|---|
| 7 open prompts per dive; daily set shared by everyone | Same; the daily set is shared per level |
| 3-second prompt preview, then a 25-second clock | 3-second preview; clock by level: 60 · 45 · 35 · 30 · 25 s (L1 → L5). Practice has no clock |
| Type one answer; a refused answer does not end the round, the clock keeps running | Same. A refusal costs only time |
| When the clock runs out, whatever is in the box is submitted | Same |
| Six fixed tiers: Plankton 10 · Too Clever 15 · Schooler 30 · Rare 60 · Deep Cut 85 · One in a Krillion 100 | Same six values: फेनः 10 · शुक्तिः 15 · मत्स्यः 30 · प्रवालः 60 · मुक्ता 85 · रत्नम् 100 |
| Tiers are editorial estimates of familiarity, not live player counts; at least one top-tier answer per prompt | Tiers are computed from the verified packs' own teaching levels and form frequency (see *Rarity*); at least one रत्नम् per prompt |
| Depth = points × 10 m; perfect dive 700 points = 7,000 m; named depth zones, the last named for Hades | Depth = points × 100 yojanas; perfect dive = 70,000 yojanas; seven lower worlds, the last is पातालम् |
| Normalises case, accents, articles, plurals; aliases; autocorrects a guess one letter from an alias | Normalises anusvāra / class nasal and final म्; accepts stem or citation form. A near-miss is **never accepted silently**: the game asks "Did you mean …?" and a yes counts one tier lower (see *Spelling tolerance* — in Sanskrit one letter is often another word or another case) |
| After each answer: tier, points, the prompt's bank composition. After the dive: every prompt, your answer, the accepted answers | Same, as the in-game dive log before the shell's result screen |
| Modes: Daily dive, Unlimited, Zen (no clock, Pass), themed packs, archive, party | daily · endless (Unlimited, clock) · practice (Zen, no clock) · four themed packs in endless/practice. No archive, no party mode |
| Tier bands: a handful of Plankton, most of a bank Rare or deeper | The most familiar 14 % of a bank is फेनः, the next 10 % शुक्तिः; three quarters of every bank is मत्स्यः or deeper |

### Why the lower worlds

The Bhāgavata Purāṇa places seven worlds below the earth — अतलम्, वितलम्, सुतलम्, तलातलम्, महातलम्, रसातलम्,
पातालम् — each ten thousand yojanas below the last (5.24.7; the Viṣṇu Purāṇa, 2.5, gives the same interval, a total
of seventy thousand, and a slightly different list of names). A रत्नम् answer is worth 100 points = 10,000
yojanas, so **each jewel sinks the diver exactly one world**, and seven jewels reach the floor of Pātāla, where the
jewels on the nāgas' hoods are what drives out the darkness (Bhāgavata 5.24.31). Tradition derives सागरः from King
Sagara: in the Rāmāyaṇa (Bāla-kāṇḍa 39–40) his sixty thousand sons dig through the earth down to Rasātala in
search of the sacrificial horse, and the Purāṇas (Viṣṇu Purāṇa 4.4; cf. Bhāgavata 9.8.4) say the ocean they dug
is called sāgara after him. The structure is Krillion's (7 × 100, a named floor); the story is Sanskrit's own.
शब्दसागरः, "sea of words", is an attested word and the name of a lexicon.

## Core loop

1. **Preview (3 s).** The prompt is shown ("पशवः · Animals — name any one word on this topic") with the six tiers
   and their points; the clock waits. A tap or any key starts at once. A player's very first prompt does not start
   by itself.
2. **Answer.** The clock runs. The player types one Sanskrit word on the akṣara keyboard (or a physical
   keyboard: Devanagari keys, or Roman letters that are transliterated as they are typed) and presses ⏎.
3. **Accepted** → the round ends. The reveal card shows the word with its meaning, the tier and its points, how
   many answers lay deeper, the number of answers in each tier of this prompt, and the ladder of the lower
   worlds (with a banner when a new world is reached). *Next prompt* (or Enter) moves on.
4. **One slip from an answer** → "Did you mean X (meaning)? It would count one tier lower." Enter or *Yes*
   takes it; any other key goes on typing.
5. **Refused** → the entry shakes and is struck through, one line says why, and the player tries again while
   time remains (the next key starts a new word; ⌫ edits the old one; ✕ clears):
   - *not in our lists* — the word may be perfectly good Sanskrit; the verified lists are closed;
   - *known, but not for this card* — on a topic card: "गजः (elephant) is filed under “Animals” here, so it does
     not score on this card"; on a form, shape or gender card: "… is Sanskrit we know, but this card cannot count
     it", followed by the card's own small print ("Only the 199 roots that have tables here count …");
   - *in this list, but not with this ending* — another case, number or gender of an answer (the answer itself is
     not named: on the form and gender prompts the ending is the answer). On word cards the line is gentler —
     "our list has this word with another ending; yours may be right too" (चटका beside चटकः is a good word);
   - *already used in this dive* — a word scores once per dive;
   - *one slip from more than one answer* — "check the spelling" (nothing is revealed);
   - *not a complete word*.
6. **Pass** (two taps) ends the round with nothing. **Hint** (L1 3 · L2 2 · L3–L4 1 · L5 0 per dive) names the
   meaning of an easy unused answer; a second tap on the same hint adds its first akṣara and length.
7. **Time up** → the entry is submitted as it stands (a pending or possible suggestion is taken, one tier
   lower); if it is refused the round ends with nothing.
8. After the seventh prompt the **dive log** shows the total depth, the world reached, and for each prompt: the
   player's answer and tier, a button that shows the jewel (or keeps it for next time), and sample answers from
   every tier. *Finish* hands the result to the shell (stars, XP, share).

A dive always completes: outcome `won` at two stars or more, `completed` otherwise, `lost` only if nothing was
accepted.

## Sanskrit rules

- **Closed world.** A word is accepted only if it is in a prompt's bank, and every bank item is a display or
  accepted form taken from `@content/vocab`, `@content/shabda`, `@content/dhatu`, `@content/samasa` or
  `cardinal()` / `cardinalVariants()` of `@sanskrit`. Nothing is generated, declined or joined by the game.
  The price is honesty in the UI: a refusal says "not in our lists", never "wrong".
  Three more packs (`sentences`, `subhashita`, `sandhi`) are read only to recognise a typed word as a word
  (see *Spelling tolerance*); nothing from them is an answer.
- **Sanskrit's openness vs. a fixed answer list.** English Krillion can enumerate "a fruit". Sanskrit can say the
  same thing as a stem, any of 24 case forms, a compound or a sandhied string. The game answers this in three ways:
  1. *The prompt fixes the shape.* Vocabulary prompts ask for a word (citation form); form prompts ask for a
     form and describe it. No prompt needs sandhi or a sentence.
  2. *Each answer has aliases.* For a lemma the citation form **and** the bare stem are accepted (वृक्षः or
     वृक्ष, फलम् or फल, पिता or पितृ, राजा or राजन्). Vikalpa forms from the packs' `Forms` arrays are separate
     answers (मत्यै and मतये both score).
  3. *Form prompts are answered by any matching cell of any verified paradigm.* "Any तृतीया form" accepts
     every instrumental of all 173 paradigms in the śabda pack; a homograph (रामाभ्याम् 3/4/5 dual) is accepted
     wherever one of its readings fits and is described with all of them.
- **Playable unit:** the whole word; typed text is compared by `spellingKey` (फलं = फलम्, गंगा = गङ्गा,
  संस्कृतम् unchanged). Lengths and first letters are counted in akṣaras (`splitAksharas`, `aksharaParts`).
- **The game never** splits by code point, derives a form by suffixing, shows a word outside the packs, or
  accepts a word the player did not type: a near-miss is a question, not a correction (see below).
- Engine functions: `spellingKey`, `normalizeDeva`, `validateDeva`, `splitAksharas`, `aksharaParts`,
  `devaToSlp1`, `transliterate`, `cardinal`, `cardinalVariants`, `toDevaDigits`.

### Spelling tolerance: a question, never a silent correction

Sanskrit spelling is harder for a learner than English spelling is for a native, and Krillion itself forgives a
letter. But Sanskrit is far larger than the packs, and its grammar lives exactly where an edit distance is
cheap: गजाः is not a misspelling of गजः, बाला is not बालः, हरः is not हारः. So:

1. **Only an exact answer (or its bare stem) is accepted outright.**
2. A typed word that matches nothing is compared, sound by sound (SLP1), with the accepted spellings of the
   current prompt. It earns a **suggestion** ("Did you mean …?") only if all of these hold:
   - the first sound is the answer's own (one exception: ज्ञ typed as ग्य);
   - the **ending is the answer's own** — everything from the last vowel on (the one exception: a
     consonant-final answer typed without its virāma, फलम for फलम्);
   - the rest differs only by *named slips*, within a budget:

   | Named slip | Cost |
   |---|---|
   | vowel length (अ/आ, इ/ई, उ/ऊ, ऋ/ॠ), ए/ऐ, ओ/औ | 0.5 |
   | ऋ written रि, रु or र (ह्रदयम्), ज्ञ written ग्य | 0.5 |
   | aspiration (क/ख, ग/घ, च/छ, ज/झ, ट/ठ, ड/ढ, त/थ, द/ध, प/फ, ब/भ) | 0.5 |
   | dental ↔ retroflex (त/ट, थ/ठ, द/ड, ध/ढ, न/ण) | 0.5 |
   | sibilants (श/ष/स), any nasal or anusvāra for another, ब/व | 0.5 |
   | a doubled consonant written single or the reverse (पत्रम् / पत्त्रम्, गछति / गच्छति) | 0.5 |
   | a missing virāma on a final consonant | 0.5 |
   | two neighbouring sounds swapped | 1 |

   No other change counts: no letter may be swapped for an unrelated one, added or dropped.
   Budget by the length of the accepted spelling: up to 3 sounds — none; 4–5 — 0.5; 6–9 — 1; 10 or more — 1.5
   (capped at 1 for L4 and 0.5 for L5);
   - **exactly one** answer of the prompt is that close (two or more → "check the spelling"; an answer too short
     to be suggested itself still counts as a second one: माम is माम् without its virāma or मम with a long vowel).
3. It is **never** suggested when the typed text is itself something the packs know — a word, a form, a stem, a
   root, a sentence word, a verse word, a part of a sandhi example, a compound member, an ordinal, a topic name,
   or one of the game's own names. That word
   is refused with what it is.
4. A word that shares everything but its ending with an answer is refused as *in this list, but not with this
   ending*: the ending is the grammar, and on the gender prompts it is the answer — so the answer is not named.
5. A suggestion that the player takes scores **one tier lower** than the word's own tier (a रत्नम् word spelt
   with help is a मुक्ता), the reveal says "You typed … ; counted as …", and its mastery event is recorded as
   *not yet correct*.
6. A Roman typist's final `h` (गजह्) is read as a visarga when the word is not otherwise known.

### Roman typing

Physical-keyboard players without a Devanagari layout can type Harvard-Kyoto letters (`gacchati`, `rAmaH`), with
the usual ITRANS conveniences `aa ii uu ee oo`, `sh`/`Sh`, `w`, `x`, and `:` for the visarga. Every keystroke is transliterated by
`transliterate(…, 'hk', 'deva')` on the whole word, so the entry always shows well-formed Devanagari. This is an
input aid only; nothing Roman is stored or compared.

## Content

### Prompts (all derived at load time in `content.ts`; no hand-typed answer lists)

"Dictionary-form words" below means: every single-word entry of the vocab pack, the citation form of every
śabda paradigm, the present "he / she" form of every dhātu, and the pack's prefixed verbs.

| Family | Prompt | Bank | From level |
|---|---|---|---|
| `cat` | a word on one vocabulary topic (26 topics). People also takes family and professions, Food takes fruits and vegetables, Animals takes birds, Time takes days and months, House takes the kitchen. Words the pack files under one topic but which plainly belong to another are cross-listed by id (`CROSS`, `CROSS_TABLES` in `content.ts`: अद्य and प्रातः under Time, शिक्षकः under Professions, विद्यालयः under Places, चक्षुः under Body …), and Question words takes every form of किम् and कति. Three topics are parts of speech and take every such word: indeclinables, adjectives (with the paradigm adjectives), verbs (with every root and prefixed verb) | vocab pack (+ śabda / dhātu citation forms as stated) | 1 |
| `adi` | a word that begins with a given sound (every sound with ≥ 8 words) | dictionary-form words and one-word compounds | 1 |
| `linga` | a noun of a given gender; from L2 also of a given gender and vowel stem ending, where the packs have at least 30 such nouns (free recall from a smaller set refuses too many good words) | vocab nouns and the paradigm nouns | 1 / 2 |
| `aksharas` | a word of one akṣara; of exactly four; of five or more; a word with a conjunct consonant | dictionary-form words and one-word compounds | 2 |
| `sankhya` | a number in words: 1–10 (1–4 in any gender); 11–19; a multiple of ten; 21–99 | `cardinal`, `cardinalVariants`, the śabda pack's nominatives of 1–4 | 1 / 2 / 3 |
| `vibhakti` | any form in a given case (2nd, 3rd, 6th, 7th from L2; 4th, 5th from L3) · any dual form · any pronoun form (the pronominal एक included) | every cell of every śabda paradigm; for the 2nd case also every neuter vocab noun's citation form, which is its accusative | 2 / 3 |
| `shabda` | any form of one given word (157 paradigms with ≥ 8 distinct forms) | the paradigm's cells | paradigm level + 1 |
| `lakara` | any form in a given lakāra · any first-person / second-person form | every cell of every dhātu; for लट् also the prefixed verbs and the vocab verbs | 2 / 3 |
| `dhatu` | any finite form of one given root (roots of level ≤ 2), in the five lakāras of the pack | the dhātu's cells | 3 |
| `krt` | a क्त्वा form · a तुमुन् form · a क्त participle (unprefixed) | the dhātu pack's kṛdantas | 3 |
| `upasarga` | a verb with a given upasarga (those with ≥ 8 verbs; a verb with two is filed under the first) · any prefixed verb (upasarga or gati) | the pack's prefixed verbs | 3 |
| `samasa` | a compound of a given type (8 types) | the samāsa pack | 4 |

- The dual cells of एक are left out everywhere ("one" has no dual; its plural is glossed "some").
- A prompt is offered at level L only if at least 6 of its answers have a content level ≤ L. Every bank has at
  least 8 answers. Exact counts are asserted in `content.test.ts`.
- An answer that is printed on the prompt's own chip (शरीरम् on Body, the stem राम as the vocative, तत्पुरुषः on its
  own prompt) is always the most familiar answer of its prompt: copying the card earns a फेनः, and a hint never
  points at it.

A dive is 7 distinct prompts drawn by the seeded rng with per-family weights for the level and at most two
prompts of a family (four at L1, which has only four families; packs lift the cap). The first prompt is always
a `cat` prompt (a warm-up).
Themed packs for endless and practice: **Mixed** (as daily) · **शब्दकोशः** words (`cat`, `adi`, `linga`,
`aksharas`, `sankhya`) · **विभक्तिः** noun forms (`vibhakti`, `shabda`) · **क्रियापदम्** verbs (`lakara`, `dhatu`,
`krt`, `upasarga`).

### Rarity (how tiers are assigned)

Krillion's tiers are an editorial estimate of familiarity. Here the estimate is mechanical and reproducible; it
uses only what the packs already assert:

- **Words:** teaching level (dominant), then whether the word has a picture emoji (picture-book words are the
  ones everyone knows), how often the pack found it in the epics (`corpus:dcs(n)`), its place in the topic's
  teaching order, and its length in akṣaras. A short editorial list (`FAMILIAR` in `content.ts`) moves a few
  words one level down (मृत्युः, निशा, ऋषिः …) and pins the grammar terms the game prints on its own chips.
- **Noun forms:** paradigm level and number together (singular < plural < dual; the dual of an easy word is as
  rare as the plural of a harder one, so that रामाभ्याम् is never a फेनः), then case (prathamā < dvitīyā < ṣaṣṭhī <
  saptamī < tṛtīyā < sambodhana < caturthī < pañcamī), pronouns a little more familiar, and a small premium
  for the second form of a vikalpa cell.
- **Verb forms:** dhātu level, lakāra (laṭ < loṭ < laṅ < lṛṭ < vidhiliṅ), person (prathama < uttama < madhyama),
  number (dual rarest), ātmanepada. Optional spellings of the same cell get almost no premium.
- **Kṛdantas:** dhātu level, length, and a premium when the form no longer begins like its root (उषित्वा of वस्).
- **Numbers:** 1–10 by counting order, the masculine and feminine forms of 1–4 above the counting forms; the
  tens by a small table (दश, शतम्, विंशतिः familiar; सप्ततिः, अशीतिः, नवतिः rare); the एकोन- variants rarest.
- **Compounds:** pack level, then length, then the pack's teaching order within the type (no two compounds of a
  type share a score).

Within a prompt the answers are ranked by this score; equal scores are ordered by the packs' own teaching order
(never by chance). The ranking is then cut into tiers:

- **रत्नम्**: about the rarest 1.2 % (at least one answer). The cut is moved to the edge of a score class, so that
  equally rare answers are jewels together: all 31 duals of the level-4 stems among the instrumental forms, for
  example — a jewel a player can describe and aim for. A class is taken whole only if it is no larger than 40
  and no more than 15 % of the bank (at least three are always allowed); otherwise the cut falls inside it, by
  the packs' teaching order.
- Of the rest, the most familiar 14 % are फेनः, the next 10 % शुक्तिः, 28 % मत्स्यः, 28 % प्रवालः and 20 % मुक्ता;
  each cut moves to a nearby change of score when there is one. Every tier is non-empty.

Tiers are a property of the prompt, the same for every player and level.

The tier lines on the reveal speak about the card, never about Sanskrit ("one of the best-known answers on
this card", "in the rarer half of this card"): दश is not an uncommon word, it is only less often the first
answer to "a number from one to ten".

`शुक्तिः` keeps Krillion's joke about "Too Clever": the shell taken for silver (śukti-rajata) is the standard
example of a mistaken perception in Indian philosophy — the answer that felt clever and was not.

### Game-local Sanskrit (not from a pack; listed in `REVIEW.md` for a human reviewer)

| String | Use | Source |
|---|---|---|
| शब्दसागरः | title | MW s.v. *śabda-sāgara* m. "sea of words"; title of Jīvānanda Vidyāsāgara's lexicon (1900); शब्द and सागर are both in the vocab pack |
| फेनः, शुक्तिः, प्रवालः, मुक्ता | tier names | Monier-Williams / Apte headwords *phena* m. "foam", *śukti* f. "pearl-oyster, oyster shell", *pravāla* m. n. "coral" (Amarakośa 2.9.93 प्रवालं पुन्नपुंसकम्; also "sprout", so the gloss always says coral), *muktā* f. "pearl" |
| मत्स्यः, रत्नम्, समुद्रः | tier names, the first zone | vocab pack (`matsya`, `ratna`, `samudra`) |
| अतलम्, वितलम्, सुतलम्, तलातलम्, महातलम्, रसातलम्, पातालम् | depth zones | Bhāgavata Purāṇa 5.24.7 (names, order, nominative forms); MW headwords for तलातल, रसातल, पाताल |
| क्त्वा, तुमुन्, क्त | names of the three kṛt suffixes | Aṣṭādhyāyī 3.4.21, 3.3.10, 3.2.102 (with 1.1.26) |

Every other Sanskrit string on screen (category names, case, number, person, gender, lakāra and samāsa names,
stem-ending labels such as अकारान्तः, pack names) is read from the packs or `@sdk` at run time.

### Minimum content

≥ 300 prompts in total (369 today); ≥ 40 available at L1 (50) and ≥ 80 at L2 (91); a 7-prompt daily does not repeat a prompt within a
week at L2+ on average (asserted as: 30 consecutive daily seeds use ≥ 60 distinct prompts at L2 and ≥ 35 at L1).

## Modes, levels, scoring

- **Levels.** L1 Śibira: `cat`, `adi`, gender; 60 s. L2 Praveśa: + endings, akṣara counts, numbers, case
  forms, laṭ/loṭ; 45 s. L3 Paricaya: + single-word paradigms, all lakāras, roots, kṛdantas, upasargas; 35 s.
  L4 Śikṣā: + compounds, consonant stems; 30 s; typo budget ≤ 1. L5 Kovida: everything; 25 s (Krillion's own
  clock); typo budget ≤ 0.5; no hints.
- **Modes.** `daily`: seed from the shell, the mixed pack, state saved under `ctx.store` (`daily:<level>`) so a reload
  resumes the same prompt with the time that was left; once finished and recorded, the dive log is shown again
  read-only (it is never submitted twice). `endless`: a new dive each time, with the clock and a pack picker. `practice`:
  no clock, pack picker.
- **Score** = points (0–700). **Depth** = points × 100 yojanas. Zones: समुद्रः below 10,000; then one lower
  world per 10,000; पातालम् at 70,000.
- **Stars:** 1 ★ for at least 4 accepted answers or 60 points; 2 ★ / 3 ★ (by points alone) at 140 / 220 points (L1),
  240 / 380 (L2), 280 / 440 (L3), 300 / 460 (L4), 310 / 480 (L5) — set from bots: a learner who answers with any word
  of their level lands near 2 ★, one who picks the rarest of three near 3 ★.
- **Personal best:** `{ label: 'Deepest dive (yojanas)', value: depth }`.
- **Mastery ids:** `vocab:<id>`, `shabda:<paradigm>:<vibhakti>.<vacana>`, `dhatu:<id>:<lakara>.<pada>.<purusha>.<vacana>`,
  `dhatu:<id>:krt.<suffix>`, `dhatu:prefixed:<id>`, `sankhya:<n>`, `samasa:<id>`; `correct` is false for an
  answer reached through a suggestion.
- **Share card:** seven emoji, one per prompt in order — 🫧 🐚 🐟 🪸 🦪 💎, ✖️ for nothing — then the level
  ("· L2", because the daily differs by level), and the summary line "34,500 yojanas · Sutalam" (Roman: the shell
  prints it as plain text). No words, so no spoilers.
- **Kept on the device:** deepest dive per level; the set of prompts whose jewel has been found ("Jewels found: 12
  of 372"); today's dive per level.

## UX notes

Portrait phone first (360 × 640 minimum). Top to bottom: the dive strip (seven tier slots and the depth),
the prompt card with a per-prompt time bar, the status line, the entry line, Hint and Pass, the akṣara
keyboard. The reveal card and the dive log replace the keyboard area. The keyboard never leaves the screen: on
a phone up to 720 px tall the prompt's small print is shown during the preview only, and if a card still does
not fit it gives way and scrolls while its time bar stays in sight; the reveal drops the ladder of worlds there. The stage's background deepens with the
depth reached (tokens and `color-mix` only). From `@ui`: `AksharaKeyboard`, `Button`, `IconButton`, `Pill`,
`ProgressBar`, `SaText`, `FitText`, `useCountdown`, `useKeydown`. Shell top bar: progress (prompt n of 7), the
clock, the depth as score. Feedback moments: tap sounds; `correct` for फेनः–मत्स्यः, `levelup` for प्रवालः and
मुक्ता, `win` for रत्नम्; shake and `wrong` haptic on a refusal; `tick` in the last five seconds. Everything is
reachable by keyboard (type, Enter, Tab to Hint / Pass); screen readers get each verdict through
`ctx.announce`. Reduced motion: no bubbles, no count-up.

## Acceptance tests

- `content.test.ts`: every bank item traces to a pack entry or engine call (ids resolve; surfaces are members of
  the cited `Forms`); every surface passes `validateDeva`; ≥ 300 prompts; every bank ≥ 8; every prompt offered
  at level L has ≥ 6 answers of level ≤ L; counts per level meet *Minimum content*; the lazy families' level
  rule equals the built prompt's level.
- `content.test.ts`: banks say what the prompts say — the part-of-speech topics hold every such pack word; the
  first-sound, length and conjunct prompts hold every dictionary-form word of that shape; `num:1-10` takes 1–4
  in three genders; the second-case prompt takes neuter citation forms; लट् takes prefixed verbs; the pronoun
  prompt takes एक; no bank holds a dual of एक; a two-prefix verb is under its first prefix.
- `content.test.ts`: cross-lists — every id in `CROSS_LISTS` resolves to a pack entry and each cross-listed word
  is an answer of its topic; `topicOf` names the topic a vocab word is filed under.
- `content.test.ts`: tiers — every prompt has all six tiers non-empty; tier order is monotone in (score, pack
  order); no jewel cut separates equal scores unless the class is larger than 40 or than 15 % of the bank; the shares of the five lower
  tiers are near 14 / 10 / 28 / 28 / 20 %; pinned sanity cases (गजः is फेनः among animals; a dual is rarer than
  its singular; लट् prathama-puruṣa singular of a level-1 root is फेनः; शतम् is not the jewel of the tens; the
  chip word is फेनः); tiers do not depend on level, seed or build order.
- `content.test.ts`: game-local Sanskrit — the strings in the table above are exactly `LOCAL_SANSKRIT`, each is
  valid NFC Devanagari, and no other Devanagari word literal exists in the game's non-test source.
- `match.test.ts`: `spellingKey` equivalences are accepted; stem and citation both resolve; every accepted
  spelling of every prompt resolves to its own item exactly, at every level.
- `match.test.ts`: suggestions — each row of the slip table earns a suggestion within budget and none over it;
  nothing is ever *accepted* that is not an exact spelling or stem; no suggestion when the first sound or the
  ending differs (the tables of real-word cases from the Sanskrit review are pinned: गजाः, बाला, हरिणी, फलः,
  पूर्वा, द्वादशः, गच्छन्ती, पठितम् → `ending` or `elsewhere`; द्रष्ट्वा-type cross-root cases → no suggestion of
  another root); a word the packs know in any way is never suggested away; two answers within budget →
  `near`; short answers are exact-only but still make a near-miss ambiguous; budgets by level and length;
  property test: for 2,000 seeded single named slips of bank answers the verdict is a suggestion of the
  original answer or a refusal, never an acceptance and never another answer.
- `input.test.ts`: Roman typing — a table of words typed key by key gives the expected Devanagari; Backspace;
  mixing on-screen keys and Roman keys keeps the text well-formed.
- `logic.test.ts`: determinism (same seed, level, mode, pack → same dive); 7 distinct prompts, first is `cat`,
  family cap, all offered at the level; daily over 30 seeds uses ≥ 60 distinct prompts at L2 and ≥ 35 at L1; no
  prompt is in every dive of a level.
- `logic.test.ts`: transitions — preview → answering → reveal → next … → log; refusals and suggestions keep the
  round open and cost nothing; a suggestion is taken only by `acceptSuggestion` (or at the bell) and scores one
  tier lower, never below फेनः; reuse within a dive is refused; pass, timeout with accepted text, with a
  suggestable text, with refused text, with empty text; hints (counts per level, two stages, target is unused,
  of the player's level, not the topic's own name, not a one-akṣara word when there is another); no transition
  after the log.
- `logic.test.ts`: simulation — for every level × 25 seeds: a jewel bot scores ≥ 650 and 3 ★ (700 and पातालम्
  unless two prompts share their jewel); a foam bot scores ≥ 70 and 1 ★; a "learner" bot (answers only words of
  its level) finishes with 1–3 ★; a random bot (garbage, passes, timeouts, hints, suggestions taken and ignored)
  always terminates in ≤ 200 steps with invariants intact (points = sum of the scored tiers, depth = points ×
  100, used keys unique).
- `logic.test.ts`: result — outcome and stars per the table; the share line is exactly seven tier emoji and the
  level; review has seven rows and no Devanagari outside `sa`; mastery ids match the documented patterns and
  resolve to pack items, `correct: false` for a suggested answer; save → restore round-trips at every step
  (suggestions included) and rejects another day, seed, level or a tampered record.
- `e2e.spec.ts` (390 px): a full daily dive typed on the akṣara keyboard to the result screen (a jewel on each
  prompt → 700, 3 ★, seven 💎 in the share); refusal path (unknown word, known word that does not fit, a
  suggestion taken, a new word typed over a refused one, clear, pass in two taps, timeout); reload resumes the
  daily, a finished daily shows its log read-only and is not submitted twice; the dive log opens at its top and
  shows a jewel only on request; practice has no clock and shows the pack picker; Roman typing on a physical
  keyboard, Enter submits even when a tool button has the focus; IAST script; 360 × 640 fits without
  horizontal overflow with all keyboard rows visible; no console errors.

## Out of scope / later

- **Synonym prompts** ("another word for water") — the most Sanskrit prompt there is, but it needs an
  Amarakośa-style synonym pack; the vocab pack has only 49 small groups.
- Declining the 842 vocabulary nouns that carry a `paradigm` link (गजेन for "any तृतीया form"). The link is
  documented as safe for stem substitution, but no game does it yet and it deserves its own engine function
  with tests. Until then the case prompts accept the ≈170 paradigm words only, and their note says so with examples.
  This is the largest fairness gap left: गृहे and ग्रामात् are refused as "not in our lists".
- Perfects, aorists, passives and causatives; prefixed forms outside लट्; feminine and neuter forms of adjectives
  and participles. The packs do not have them, so they are honestly refused.
- A descent animation between prompts, sound of its own, a "how you compared" readout (needs other players).
- Live rarity from real players (needs a server), archive of past dailies, party mode, audio.
- An editorial override table for tiers once a teacher has played the prompts.

## Open questions

1. **Reviewer:** the game-local strings above; whether the seven lower worlds should follow the Bhāgavata
   order (used) or the Viṣṇu Purāṇa's (atala, vitala, nitala, gabhastimat, mahātala, sutala, pātāla); whether प्रवालः
   (m.) or प्रवालम् (n.) is the better display form for "coral".
2. **Owner:** clocks per level are a first guess from bot timing, not from players — watch where testers time
   out. A spelling suggestion costs one tier (Krillion's own autocorrect costs nothing): keep, or make it free for
   the two lowest tiers?
3. **Owner:** the daily differs by level so that every player gets answerable prompts; a single daily for all
   levels would make share cards comparable across levels but would have to be vocabulary-only.
