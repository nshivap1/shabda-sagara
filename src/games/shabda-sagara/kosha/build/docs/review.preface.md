# kosha — review sheet

This file is for the Sanskrit accuracy reviewer. Everything below the preface is generated from the built files by `build/06_docs.py`.
Nothing in the pack has been reviewed by a second person; `humanReviewed` is set nowhere.

## What to read first

1. **§B, the top 20 of every prompt.** These are the words a learner sees as hints and first answers. The first eight should be the eight a schoolchild would say.
2. **§D, the override table.** Every hand correction of a single word, with its reason.
3. **§E and §F, the hand-keyed lists.** The order of the reviewed-familiar words and of the lore lists is a judgement of familiarity made by the data engineer. Each item is machine-confirmed as a headword; the *order* is not.
4. **§C, the verb classes**, which were read in full.
5. **§G, what was held back**, in case a reviewer can supply the missing confirmation.

## How a row got here

A word is shipped when two independent source families know it with that gender and its nominative has two confirmations (README, "Rules").
A membership comes through a route; the measured precision of each route is in the README and in `build/routes.json`.
The estimate in the last column of §A is a weighted mean of those route precisions, not a separate read of that prompt.

## Rows the data engineer already doubts

- क्रोष्टुः (jackal): the nominative of kroṣṭu is irregular (क्रोष्टा); this form came through the regular u-stem rule with a second confirmation. Left in, deep in the tail; a reviewer should decide.
- पुण्यम् under Kubera: an artefact of how the UoH file splits one verse; removed by the override table. Other artefacts of the same kind may exist in that file.
- लवणः as "camel" and करः as a river (DCS sense tree), सुशाकः as "eye" (Śabdakalpadruma): each is in its source, none could be confirmed elsewhere.
- प्रेमभक्तिः under Kṛṣṇa (Vācaspatyam): the first word of a longer definition was taken as a synonym. One such row in a 50-row read.
- Śabdakalpadruma writes "-वृक्षः" of plants that are not trees (sesame, a creeper). About 4 % of the rows read in `kind:tree` through that route.
- Tail members of the epic character prompts are "names attested at least three times in that epic and glossed as that kind of name by both Monier-Williams and the DCS". They include gods and ancestors who are only mentioned there (कार्तिकेयः, दनुः in the Rāmāyaṇa prompt).
- `kind:celestial-being` still has named individuals where the source gives no sign that the word is a name (ताम्रकर्णी, a female elephant of a quarter). The proper-name rules removed {{NAMES_REMOVED}} such rows (§H); it cannot be complete.
- गलति is not accepted as a verb of eating although the Dhātupāṭha gives that sense first; पीयते is accepted as a verb of drinking (पीङ् पाने). Both would matter only if `verb:eating` is shipped.

## Decisions that a reviewer may want to overturn

- **Avatāras and epic heroes are not in `lore:deity`.** Rāma, Kṛṣṇa, Hanumān, Garuḍa and Śeṣa have their own prompts; the deity prompt opens with शिवः, विष्णुः, गणेशः, लक्ष्मीः, सरस्वती, इन्द्रः, अग्निः, सूर्यः.
- **A platform word is a head only where it is the same item.** कर्णः "ear" is a head of `kind:body-part`; in the Mahābhārata prompt कर्णः is the hero, a reviewed-familiar word with no headId. वनम् is a deep answer of `syn:water`, not a head.
- **Many-meaninged words are deep in class prompts.** A word with four or more Amarakośa meanings (हरिः) sits at rarity 800+ in every `kind` prompt, whichever row put it there.
- **The genus word is an answer of its class** where the platform or the reviewed list has it (वृक्षः in `kind:tree`, भूषणम् in `kind:ornament`), but कुसुमम् is only a deep answer of the flower prompt.
- **Time adverbs are answers of `kind:time`** (अद्य, श्वः, प्रातः; gender `x`), because learners give them.
- **The spelling cards take the dictionary standard (round 13, 18 Dec).** A `shape` card accepts every verified word of its shape (adjectives too, cited in the masculine) and the *one-dictionary words*, which are single-source plus morphology and wait for a human reviewer: Monier-Williams prints the word with its gender or as an adjective (m. f. n.), it is a regular vowel stem or a -मत्/-वत् possessive with a verified base, the gender row is a word of its own in literature (not L., not ifc. only, not doubtful), the corpus does not contradict the gender, the content screen passes (English MW senses and Devanagari fragments), and either the corpus uses it in that gender or, on a formation card (महा-, सु-/दुर्-, a number, -पतिः, -करः/-कारः, -जः, -दः), its other part is a verified word. Those words are deep (rarity 800+), never jewels, and left out where they are one slip or one ending from a course word. Their count per card is `round13_one_dictionary` in `catalog_report.json`; the Sanskrit review is `/home/claude/reviews/review-r13-sanskrit.md`. A reviewer who wants two source families here too should set the pool back in `05_catalog.py` (round 13); the -त्वम् and -ता cards stay retired either way, because Pāṇini 5.1.119 makes those nouns of any noun or adjective.
- **Names from the hymns (round 14, 18 Dec).** The owner asked for the sahasranāmas of the common gods, every name counting. The names of the Viṣṇusahasranāma (Mahābhārata 13.135) and the Lalitāsahasranāma (Brahmāṇḍapurāṇa) come from two documents of sanskritdocuments.org each, the stotra and the nāmāvalī, typed apart: a name is kept only where both agree (`build/sahasra/`); the Śivasahasranāma of the Mahābhārata (13.17) comes from the DCS text, every nominative of its name list. They stand on `syn:vishnu`, `syn:shiva` and a new `syn:lalita`, each with its locus, at their lexicon rarity (650 when no dictionary has them), never familiar answers, never inherited by `lore:deity`. Left out, with the reason in `$KOSHA_WORK/tmp/sahasra_report.json`: over 14 akṣaras, one akṣara, the sensitive list and the hymns' own erotic, genital, intoxication and varṇa words, the reviewer's probes, another god's familiar name, round 13's wrong-gender spellings. These names are single-source (the hymn) and wait for a human reviewer; the Sanskrit review of the round is `/home/claude/reviews/review-r14-sanskrit.md`.
- **The Karṇa card (round 15, 19 Dec).** The owner decided that `syn:karna` ships with सूतपुत्रः, the epic's own name for Karṇa, which round 11 had dropped under the no-caste rule; it is also an answer of `syn:epic-hero`. सौतिः (also the narrator Ugraśravas) and वृषसेनः (his son) stay out. The card's other answers are the dictionary's (राधेयः, वसुषेणः, वैकर्तनः, आधिरथिः, आर्किः), कर्णः from MW L44787 ("N. of a king of Aṅga"; the course word कर्णः is the ear and no longer heads this card), and the eight son-of names the round-11 review passed (`curated/epic-names.json`). Four name cards now name their bearer in Devanagari: इन्द्र, यम, अर्जुन, बुद्ध.
- **Senses from later MW entries (round 16, 23 Dec).** The owner's अजा was refused on `syn:goat-or-sheep`: the MW route read only a word's first row, and अजा's is "N. of Prakṛti" (the she-goat is the headword L2101). The route now also reads a later headword of the same word (MW H1-H4, with its own gender), a head noun with a sex or age word (she-/he-, female, male, young: छागा, हंसी), and an entry that is only "id.", read as the entry just before it when that is the same word in another gender (छागी after छागा). Lexicographers-only and Nighaṇṭu-only senses do not count; such a word is never a jewel, and a later headword's sense is deep (650+), because the corpus count is the first headword's. Only shipping cards take them. The Sanskrit review of all 187 found (`/home/claude/reviews/review-r16-sanskrit.json`) dropped 22 in `overrides.json` (unattested nominatives, a wrong gender, another word's case form, one-text or Wilson-only senses, the teen rule); 165 stay. Low-confidence accepts the review named (dictionary-only: कीटमाता, कोशकारिका, घोरवाशिनी, पिल्लका, कनेरा, एडी) wait for the human reviewer.
