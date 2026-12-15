# शब्दसागरः — Sanskrit review sheet

Status: **no human Sanskrit reviewer has signed this yet.** The manifest says `status: 'beta'` until one does.
Only a human reviewer ticks the boxes below.

## 1. Game-local Sanskrit (the only Sanskrit typed by hand in this game)

Pinned by `content.test.ts`: the list in `content.ts → LOCAL_SANSKRIT` must equal this table, and no other
Devanagari literal may appear in the game's source.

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

## 2. Things a teacher should look at first

1. **Tiers are computed, not judged.** Play a few prompts and open "What else was down there?" in the dive log: is the
   फेनः word the one every student knows, and the रत्नम् word a fair "rare" one? The formula is in PRD.md → Rarity;
   an override table can be added.
2. **Topic prompts use the vocab pack's categories**, so "Animals" also accepts पुच्छम् (tail) and शृङ्गम् (horn);
   the prompt therefore says "name any one word on this topic". Words that plainly belong to a second topic are
   cross-listed by id in `content.ts` (`CROSS`, `CROSS_TABLES`: अद्य under Time, शिक्षकः under Professions, चक्षुः
   under Body, …). Please read those two short tables: is anything there that does not belong, and which obvious
   words are still refused on a topic? A word filed elsewhere is refused as "filed under “…” here".
3. **Spelling tolerance.** Nothing is corrected silently. A word one *named* slip from exactly one answer (vowel
   length, aspiration, dental / retroflex, a sibilant, a nasal, ब / व, ऋ as रि, a doubled consonant, a missing final
   virāma) earns "Did you mean …?", and a yes scores one tier lower. The first sound and the ending must already be
   right; a word the packs know in any way is never suggested away; another ending of an answer is refused as
   "in this list, but not with this ending". Is that the right lesson — and should the question cost a tier?
4. **Case and verb-form prompts accept only words that have a full table in the packs** (173 nominal paradigms,
   199 roots). A correct form of any other word (गृहे, ग्रामात्) is refused as "not in our lists (it may still be
   good Sanskrit)". This is the largest fairness gap; closing it needs an engine function that declines the vocab
   nouns (see PRD → Out of scope).
5. **Lower worlds as a game goal.** The dive ends at पातालम्; the text avoids calling any of it "hell".
6. **Glosses of refused words.** A known word that does not fit a prompt is shown with what the packs know about
   it ("गजम् = elephant (in our sentences)"). A word with several readings shows the most familiar one and
   "(+n more)".

## 3. Sign-off

| Reviewer | Date | Scope | Notes |
|---|---|---|---|
| | | | |
