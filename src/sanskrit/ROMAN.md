# Roman input (`roman.ts`): Sanskrit from an English keyboard

People without a Devanagari keyboard type Sanskrit the way they would text it: `krishna`, `sita`,
`gyaan`, `ganesh`, no diacritics, any capitalisation. `roman.ts` turns that into Devanagari
candidates, best first, the way Google Input Tools does. `@ui`'s `RomanInput` puts it in a text
field that uses the device's own keyboard.

## How Google does it (measured 17 Dec 2026)

We sent 904 inputs and about 150 single-rule probes to the endpoint behind
inputtools.google.com (`itc=sa-t-i0-und`, the Sanskrit transliteration code). The official
Transliterate API was shut down in 2011, and this endpoint is undocumented and only works
from a server. So it is a reference to copy, not a service to call.

| What | Google |
|---|---|
| Case | Ignored: `T D N S R` are not retroflex or long |
| Diacritics | IAST marks pass through untouched (ASCII only) |
| Vowels | Length only as typed: `a i u` short, `aa ii ee uu oo` long; `ai au` diphthongs; `ae` is अए |
| ṛ, ḷ | `ri` / `ru` after a consonant is ṛ where a consonant follows or the word ends (`pitri` पितृ); `lri` ऌ |
| Aspirates | Stop + `h`: `kh gh th dh ph bh`; `ch` च, `chh` छ |
| Sibilants | `sh` श (ष second); `s` स; `z` श |
| Clusters | `x` and `ksh` क्ष; `gy` ज्ञ; `jn` ज्न (ज्ञ second); `dny` द्न्य |
| Visarga | `h` after a vowel at the end of a word (or before a stop) is ः |
| Anusvāra | `m` before a consonant or at the end is ं (`kampa` कंप, `jalam` जलं) |
| Final consonant | Gets its inherent अ (`arjun` अर्जुन, `kat` कत) |
| Words | Each space-separated word on its own; no completion of partial input |
| Dictionary | Real words are ranked first (`krishna` कृष्ण, `sita` सीता, `vishnu` विष्णु); otherwise the rules give short vowels |

Google's first candidate was the word we meant for 386 of 520 plain spellings (74%). It misses
mostly on vowel length (`kunti` कुन्ति, `yamuna` यमुन) and on unfamiliar words (`kashih` कषिः,
`purvashadha` पुर्वस्धा).

## How `roman.ts` does it

1. **Rules** (`romanLiteral`). These read the input into Roman units (longest match first) and give
   each unit's readings a cost that depends on the letters around it. A beam search returns the
   cheapest spellings. The costs follow the Google conventions above.
2. **Dictionary** (`createRomanIndex`). The caller passes words with a familiarity weight, where
   lower means better known. A typed word is matched in tiers:
   - **exact**: a rule reading that is itself a word in the dictionary;
   - **key**: the loose key, where vowel length, retroflex against dental, श against ष, a nasal before a
     stop, a doubled letter, and ṛ against `ri` all fold together;
   - **visarga**: matches when the final visarga or anusvāra is not typed (`rama` gives रामः);
   - **ending**: matches when the final अः is not typed either (`arjun` gives अर्जुनः);
   - **loose**: also matches when the aspiration is left out, `s` is typed for `sh`, `b` for `v`, `ru`
     for ṛ, there is no visarga before a consonant, or the marks are dropped from IAST (`krsna`).

   Each tier has a cost, and a word's familiarity is added to it. A key match whose final vowel
   was typed at the wrong length costs as much as a missing visarga. This is because players leave
   both out equally often: `shiva` gives शिवः before शिवा, and `sita` gives सीता. A vowel typed long
   (`aa ii ee uu oo`) where the word has it short costs more anywhere in the word, so `peet` is पीतः,
   not पिता. A vowel typed short costs nothing, because casual typists never mark length.

   A caller whose answers are only dictionary words passes a higher `ruleCost` (Śabdasāgaraḥ uses
   3). Then even a little-known word that matches only loosely (`dhumakethuh` for धूमकेतुः, with `th`
   for त) comes before a spelling made up by the rules.
3. `romanCandidates` merges the two by cost and drops repeats. `romanSpelling` goes the other way:
   it gives the careful spelling of a word, which `RomanInput` uses to put a hint into the field as
   typed letters.

### Where it differs from Google, on purpose

Every change below follows a Sanskrit rule, the spellings in the game's 41,000-word dictionary, or
both. The dedicated Sanskrit review of 17 Dec counted each one there.

- **Nasals.**
  - A nasal before a stop takes that stop's class: `ganga` gives गङ्ग, `pancha` पञ्च. Google writes
    न् before every stop its dictionary does not know (अन्जन), which is not a Sanskrit spelling.
  - `n` before s, ś, ṣ or h is ं (8.3.24): `hansa` gives हंस, `sinha` सिंह.
  - `m` before a stop, a sibilant, v or h is ं (कंप, संवाद); before a nasal, y or l it stays म्
    (निम्न, काम्य). The prefix sam- before y, l or r is ं (संयोग).
- **ṇatva.** An `n` after r, ṛ or ṣ, with nothing in between that blocks it, is ण first (`purana`
  पुरण). The exceptions are straight after a stop (शत्रुघ्न) and before another n (प्रपन्न).
- **Sibilants.**
  - ṣ comes first before ṭ, k, p and ph (`kashta` कष्ट, `pushpa` पुष्प).
  - Before ṇ it comes first except after a (`vishnu` विष्णु but `prashna` प्रश्न).
  - After i, u, ṛ, e, o or r, ṣ comes first by a hair, as it does four times in five in the
    dictionary.
  - ś comes before c (`nischay` निश्चय).
- **jñ.** `jn`, `gy`, `gny` and `dny` give ज्ञ first, where Google gives ज्न and द्न्य; neither occurs
  in any Sanskrit word. `gy` after a consonant is ग्य, and after a vowel ग्य is a near tie
  (भाग्य).
- **ṛ and long ṛ-type vowels.**
  - `ri` after t is रि first (त्रि, रात्रि); पितृ still comes from the dictionary.
  - `shri` and `sri` are श्री.
  - `rii` and `ruu` are री and रू, never two vowels.
- **ह and the visarga.** `h` stays ह before m, n, y, r, l and v (`brahma` ब्रह्म; Google gives ब्रःम)
  and before a voiced stop, where a visarga never stands.
- **Letters and marks.**
  - `f` and `q` give फ and क, because Sanskrit has no nukta letters.
  - `|` and `||` give the daṇḍas, an apostrophe gives ऽ, and `aum` gives ॐ like `om`.
- **IAST input.**
  - Input with IAST marks is read as IAST. With marks on some letters only, `sh` is read as ś and
    a final `h` as ḥ (`rāmah` gives रामः).
  - The dictionary sees such a word with its marks folded away.
  - A reading that is not well-formed is never offered.

## Measured

| | Google | `roman.ts`, rules alone | `roman.ts` + Śabdasāgaraḥ's dictionary |
|---|---|---|---|
| First candidate is the meant word (520 plain spellings) | 386 (74%) | — | 511 (98%) |
| First candidate is the meant word (all 904 inputs) | — | — | 894 (98.9%) |
| Meant word in the first 3 (904) | — | — | 904 (100%) |
| First candidate is the meant word, typed without the final visarga (423) | — | — | 397 (94%) |
| Agrees with Google's first candidate (520) | — | 287 (55%); in the first 5: 380 (73%) | — |
| First candidate is the meant word, 185 casual spellings from the Sanskrit review (`th` for त, `ee`, `w`, `ru`, dropped endings) | — | — | 166 (90%); most misses are two genders of one word |

The misses are real ambiguities, where the dictionary holds both readings: `sa` is सः and सा,
`purva` is पूर्वः and पूर्वा. Two are variant spellings that the game also accepts (शन्तनुः,
अभिज्ञानशकुन्तलम्). The game's dictionary is its 22,473 kośa words plus the platform's word forms,
about 41,000 spellings in all; it leaves out bare stems and roots, which are never answers. The
index builds in about 400 ms in one go, or 32 words at a time between frames, and takes about
23 MB. A lookup takes 0.1–0.5 ms, and about 3 ms for 40 letters; the rules read at most 64
letters of a word.

Fixtures: `roman.fixture.ts` holds Google's answers for the 520 plain spellings.
`src/games/shabda-sagara/roman-typing.fixture.json` holds the 904 inputs and the words they were meant for.
