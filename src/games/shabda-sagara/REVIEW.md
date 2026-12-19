# शब्दसागरः — Sanskrit review sheet

Status: **no human Sanskrit reviewer has signed this yet.** The manifest says `status: 'beta'` until one does.
Only a human reviewer ticks the boxes below.

## 1. Game-local Sanskrit (the only Sanskrit typed by hand in this game)

Pinned by `content.test.ts`: the list in `content.ts → LOCAL_SANSKRIT` must equal this table, and no other
Devanagari literal may appear in the game's source (code round 3 added none).

| ☐ | String | Where it is shown | Meaning intended | Evidence (web fact-check of 15 Dec 2026, notes in the build log) |
|---|---|---|---|---|
| ☐ | शब्दसागरः | title | "sea of words" | MW *śabda-sāgara* m.; title of Jīvānanda Vidyāsāgara's lexicon (1900) |
| ☐ | फेनः | tier 10 | foam | MW / Apte *phena* m. |
| ☐ | शुक्तिः | tier 15 | (oyster) shell | MW / Apte *śukti* f. "pearl-oyster, oyster shell"; the *śukti-rajata* example |
| ☐ | मत्स्यः | tier 30 | fish | vocab pack `matsya` |
| ☐ | प्रवालः | tier 60 | coral | MW / Apte *pravāla* m. n.; Amarakośa 2.9.93 प्रवालं पुन्नपुंसकम्. **Question:** प्रवालः or प्रवालम् as the display form? |
| ☐ | मुक्ता | tier 85 | pearl | MW / Apte *muktā* f. |
| ☐ | रत्नम् | tier 100 | jewel | vocab pack `ratna` |
| ☐ | समुद्रः | depth zone 0 | the sea | vocab pack `samudra` |
| ☐ | अतलम् वितलम् सुतलम् तलातलम् महातलम् रसातलम् पातालम् | depth zones 1–7 | the seven lower worlds | Bhāgavata Purāṇa 5.24.7 (names, order, nominatives; each ten thousand yojanas apart). **Question:** Bhāgavata order (used) or Viṣṇu Purāṇa 2.5 order? |
| ☐ | क्त्वा | prompt chip | the gerund suffix | Aṣṭādhyāyī 3.4.21 |
| ☐ | तुमुन् | prompt chip | the infinitive suffix | Aṣṭādhyāyī 3.3.10 |
| ☐ | क्त | prompt chip | the past-participle suffix | Aṣṭādhyāyī 3.2.102, 1.1.26 |
| ☐ | योजनानि | depth unit ("3,000 योजनानि") | yojanas | MW *yojana* n.; depth is always a multiple of 100, so always plural (the count-up runs in hundreds) |
| ☐ | कोशात् | mark of a kośa-only answer on the reveal | "from the kośa" | ablative of *kośa* (Sanskrit review, 17 Dec, chose it over कोशः) |
| ☐ | निमज्ज | the title screen's big button | "Dive!" | imperative 2 sg. of ni-√majj (parasmaipada) |
| ☐ | आरभस्व | Start | "Begin!" | imperative 2 sg. of ā-√rabh (ātmanepada) |
| ☐ | अग्रिमम् | Next | "the next one" | MW *agrima*; the review replaced अग्रे (a bare adverb) |
| ☐ | फलम् | from the last reveal to the dive log | "the result" | MW *phala* n. |
| ☐ | समापय | Finish (record the dive) | "Complete it!" | imperative 2 sg. of the causative of sam-ā-√āp |
| ☐ | प्रतिगच्छ | Back (after the dive was recorded) | "Go back!" | imperative 2 sg. of prati-√gam |
| ☐ | सं | the keyboard switch's Sanskrit half (the other half reads "En") | "Sanskrit" (the akṣara keyboard) | short for संस्कृतम्, the abbreviation the platform's icon uses; a label, not a word (owner's request, 17 Dec) |
| ☐ | अमरकोशः | source name on the reveal ("अमरकोशः 2.5.1") | the Amarakośa | title, nominative |
| ☐ | रामायणम् | source name on the reveal | the Rāmāyaṇa | title, nominative |
| ☐ | महाभारतम् | source name on the reveal (also "महाभारतम् 13.135", the Viṣṇusahasranāma; "13.17", the Śivasahasranāma) | the Mahābhārata | title, nominative |
| ☐ | ब्रह्माण्डपुराणम् | source name on the reveal for a name of the Lalitāsahasranāma (round 14) | the Brahmāṇḍapurāṇa | title, nominative; MW *brahmāṇḍa-purāṇa* n.; a word of the pack (lore:sacred-text) |

### Site copy (the standalone site's share image and link preview; not shown in the game)

Lives in `site/site.json` with a source for each word; checked by `tests/contract/site.test.ts`.

| ☐ | String | Where it is shown | Meaning intended | Evidence |
|---|---|---|---|---|
| ☐ | प्रतिदिनं निमज्ज | tagline: share image, link-preview description | "Dive every day!" | प्रतिदिनम् ind. "day by day, daily" (MW L131512), म् as anusvāra before न, + निमज्ज, the Dive button above (owner's wording, 17 Dec; it replaced शब्दसागरं निमज्ज) |

## 2. Things a teacher should look at first (version 2.1)

1. **The kośa pack decides what counts.** Open prompts (synonyms, kinds, epics and lore, shapes, verbs) are
   catalogue data built from the Amarakośa net, the Digital Corpus of Sanskrit and the course packs; its own
   review sheet is `kosha/REVIEW.md`, with the build notes in `kosha/README.md`. The game adds no Sanskrit to it.
2. **Tiers come from the catalogue's rarity** (lower = more familiar), the jewel of each prompt is chosen by the
   data build (decision D1: a primary-sense member, unique across the catalogue, rare). Please play a few prompts
   and open each row's ▾ in the dive log: is the फेनः word one every student knows, the रत्नम् word a fair rare one?
3. **What the reveal says.** The word, its own meaning when the pack has one (a meaning that only repeats the
   prompt is left out), and for a kośa-only word a "kośa" mark with a locus only where a reader can look it up
   ("Amarakośa 2.5.1"; "Rāmāyaṇa" / "Mahābhārata" for words attested there). Is "Amarakośa x.y.z" the right
   citation form, and should a corpus attestation be named at all?
4. **The daily** is the same seven prompts for every level; at most two of them have no word a first-year
   learner knows (rarity under 100). Is that a fair day for a beginner?
5. **Spelling tolerance.** Nothing is corrected silently. A word one *named* slip from exactly one answer (vowel
   length, aspiration, dental / retroflex, a sibilant, a nasal, ब / व, ऋ as रि, a doubled consonant, a missing final
   virāma) earns "Did you mean …?", and a yes scores one tier lower. A taught word is preferred over a rare one
   when both are equally close. Is that the right lesson, and should the question cost a tier?
6. **Grammar pack** (levels 2–5): case and verb-form prompts accept only words that have a full table in the
   packs. A correct form of any other word is refused as "Not on the list."; the live region adds that it may
   still be good Sanskrit.
7. **Lower worlds as a game goal.** The dive ends at पातालम्; the text avoids calling any of it "hell".
8. **"Filed under …".** A real word that belongs to another open prompt names that prompt's label. Labels are
   catalogue data.

## 3. Sign-off

| Reviewer | Date | Scope | Notes |
|---|---|---|---|
| | | | |
